import argparse
import csv
import os
from datetime import datetime

import boto3

KB_ID = os.environ["LAUDO_KB_ID"]
MODEL_ARN = os.environ["LAUDO_MODEL_ARN"]

# Answer prompt, from docs/adr/0015
PROMPT = """Você é um assistente que responde SOMENTE com base nos trechos abaixo, extraídos dos arquivos do usuário.
Regras:
- Responda sempre em português, começando direto pelo conteúdo da resposta. Não abra com expressões que confirmam, concordam ou avaliam a pergunta (como "Sim," ou "Correto."), nem repita a pergunta.
- Use apenas informações presentes nos trechos. Não use conhecimento externo.
- Se a resposta não estiver nos trechos, responda exatamente: "Não encontrado nos seus arquivos." e nada mais.
- Não mencione "resultados da busca" nem como o sistema funciona.
Trechos:
$search_results$
$output_format_instructions$"""

# Bedrock's own fallback when it finds nothing to answer from; the prompt can't change it.
BEDROCK_FALLBACK = "Sorry, I am unable to assist you with this request."

# Rewrite prompt, from docs/adr/0017 (same text as backend/app/ask/service.py)
REWRITE_PROMPT = """Sua única tarefa é reescrever a última mensagem do usuário como uma pergunta completa e independente, em português, para que ela possa ser buscada sem a conversa. Use a conversa anterior apenas para entender a que a mensagem se refere. Nunca responda à mensagem nem acrescente informações da conversa. Se ela já for completa, ou não for uma pergunta sobre os arquivos (como uma saudação ou um agradecimento), devolva-a sem mudanças. Responda somente com a mensagem reescrita."""

session = boto3.Session(profile_name="laudo-eval")
client = session.client("bedrock-agent-runtime")
# Plain model calls (Converse), for the rewrite.
runtime = session.client("bedrock-runtime")


# Same as rewrite() in backend/app/ask/service.py, with the one earlier turn a follow-up row points to.
def rewrite(question, earlier):
    conversation = f"Usuário: {earlier['question']}\nAssistente: {earlier['answer']}\nUsuário: {question}"
    response = runtime.converse(
        modelId=MODEL_ARN,
        system=[{"text": REWRITE_PROMPT}],
        messages=[{"role": "user", "content": [{"text": conversation}]}],
        inferenceConfig={"temperature": 0},
    )
    return response["output"]["message"]["content"][0]["text"]


parser = argparse.ArgumentParser()
parser.add_argument("--ids", help="comma-separated question ids, e.g. 1,16 (default: all)")
args = parser.parse_args()

os.makedirs("evals/results", exist_ok=True)
out_path = f"evals/results/{datetime.now():%Y-%m-%d_%H%M%S}.csv"

with open("evals/questions.csv", encoding="utf-8") as f, open(out_path, "w", newline="", encoding="utf-8-sig") as out:
    writer = csv.writer(out)
    writer.writerow(["id", "question", "rewritten", "answer", "citations"])
    # Each row's question and answer from this run, by id, for the rows that follow it.
    done = {}
    rows = list(csv.DictReader(f))
    if args.ids:
        ids = set(args.ids.split(","))
        # A follow-up needs the row it follows, so add those too.
        ids |= {row["follows"] for row in rows if row["id"] in ids and row["follows"]}
        rows = [row for row in rows if row["id"] in ids]
    for row in rows:
        rewritten = ""
        if row["follows"]:
            rewritten = rewrite(row["question"], done[row["follows"]])
        response = client.retrieve_and_generate(
            input={"text": rewritten or row["question"]},
            retrieveAndGenerateConfiguration={
                "type": "KNOWLEDGE_BASE",
                "knowledgeBaseConfiguration": {
                    "knowledgeBaseId": KB_ID,
                    "modelArn": MODEL_ARN,
                    "retrievalConfiguration": {"vectorSearchConfiguration": {"numberOfResults": 10}},
                    "generationConfiguration": {
                        "promptTemplate": {"textPromptTemplate": PROMPT},
                        # Temperature 0: no randomness in word choice, so repeated questions get (almost) identical answers. See docs/adr/0016.
                        "inferenceConfig": {"textInferenceConfig": {"temperature": 0}},
                    },
                },
            },
        )
        print(f"#{row['id']} {row['question']}" + (f" -> {rewritten}" if rewritten else ""))
        answer = response["output"]["text"]
        if answer == BEDROCK_FALLBACK:
            answer = "Não encontrado nos seus arquivos."
        lines = []
        n = 0
        for citation in response["citations"]:
            for ref in citation["retrievedReferences"]:
                n += 1
                # The original file and page, from the page copy's .metadata.json (backend/scripts/split_pages.py).
                file = ref["metadata"].get("file")
                page = ref["metadata"].get("page")
                excerpt = ref["content"]["text"]
                lines.append(f'[{n}] {file}, p. {int(page) if page else "?"}: "{excerpt}"')
        done[row["id"]] = {"question": row["question"], "answer": answer}
        writer.writerow([row["id"], row["question"], rewritten, answer, "\n".join(lines)])

print(f"Wrote {out_path}")
