import os
from functools import cache

import boto3

from app.conversations import service as conversations

KB_ID = os.environ["LAUDO_KB_ID"]
MODEL_ARN = os.environ["LAUDO_MODEL_ARN"]

# Answer prompt, from docs/adr/0015 (same text as evals/run.py)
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
NOT_FOUND = "Não encontrado nos seus arquivos."

# Rewrite prompt, from docs/adr/0017
REWRITE_PROMPT = """Sua única tarefa é reescrever a última mensagem do usuário como uma pergunta completa e independente, em português, para que ela possa ser buscada sem a conversa. Use a conversa anterior apenas para entender a que a mensagem se refere. Nunca responda à mensagem nem acrescente informações da conversa. Se ela já for completa, ou não for uma pergunta sobre os arquivos (como uma saudação ou um agradecimento), devolva-a sem mudanças. Responda somente com a mensagem reescrita."""

# The Bedrock clients, given to the route with Depends (docs/adr/0019), so a test can swap them for fakes with
# app.dependency_overrides. @cache makes each one once, on first use, and returns that same one after.
@cache
def bedrock_agent():
    return boto3.client("bedrock-agent-runtime")


# Plain model calls (Converse), for the rewrite.
@cache
def bedrock_runtime():
    return boto3.client("bedrock-runtime")


# Turns a follow-up like "e o prazo dele?" into a full question, so the search knows what "dele" is.
def rewrite(question, history, runtime):
    conversation = ""
    for turn in history:
        conversation += f"Usuário: {turn['question']}\nAssistente: {turn['answer']}\n"
    conversation += f"Usuário: {question}"
    response = runtime.converse(
        modelId=MODEL_ARN,
        system=[{"text": REWRITE_PROMPT}],
        messages=[{"role": "user", "content": [{"text": conversation}]}],
        inferenceConfig={"temperature": 0},
    )
    return response["output"]["message"]["content"][0]["text"]


def ask(question, conversation_id, user, client, runtime, table):
    # The conversation so far, from the table (docs/adr/0020); none for a first question.
    history = []
    if conversation_id:
        history = conversations.get_history(table, user, conversation_id)
    # What gets searched: the question itself, or its rewrite for a follow-up. The turn saves the original.
    search = question
    if history:
        search = rewrite(question, history, runtime)
        print(f"Rewritten question: {search}")
    response = client.retrieve_and_generate(
        input={"text": search},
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

    answer = response["output"]["text"]

    citations = []

    if answer == BEDROCK_FALLBACK:
        answer = NOT_FOUND
    else:
        for citation in response["citations"]:
            for ref in citation["retrievedReferences"]:
                # The original file and page, from the page copy's .metadata.json (backend/app/documents/split.py).
                page = ref["metadata"].get("page")
                citations.append({
                    "file": ref["metadata"].get("file"),
                    "page": int(page) if page else None,
                    "excerpt": ref["content"]["text"],
                })

    conversation_id = conversations.save_turn(
        table, user, conversation_id, len(history) + 1, question, answer, citations
    )
    return {"answer": answer, "citations": citations, "conversation_id": conversation_id}
