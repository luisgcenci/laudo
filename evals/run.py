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

client = boto3.Session(profile_name="laudo-eval").client("bedrock-agent-runtime")

os.makedirs("evals/results", exist_ok=True)
out_path = f"evals/results/{datetime.now():%Y-%m-%d_%H%M%S}.csv"

with open("evals/questions.csv", encoding="utf-8") as f, open(out_path, "w", newline="", encoding="utf-8-sig") as out:
    writer = csv.writer(out)
    writer.writerow(["id", "question", "answer", "citations"])
    for row in csv.DictReader(f):
        response = client.retrieve_and_generate(
            input={"text": row["question"]},
            retrieveAndGenerateConfiguration={
                "type": "KNOWLEDGE_BASE",
                "knowledgeBaseConfiguration": {
                    "knowledgeBaseId": KB_ID,
                    "modelArn": MODEL_ARN,
                    "retrievalConfiguration": {"vectorSearchConfiguration": {"numberOfResults": 10}},
                    "generationConfiguration": {"promptTemplate": {"textPromptTemplate": PROMPT}},
                },
            },
        )
        print(f"#{row['id']} {row['question']}")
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
        writer.writerow([row["id"], row["question"], answer, "\n".join(lines)])

print(f"Wrote {out_path}")
