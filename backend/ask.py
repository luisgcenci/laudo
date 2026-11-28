import json
import os

import boto3

KB_ID = os.environ["LAUDO_KB_ID"]
MODEL_ARN = os.environ["LAUDO_MODEL_ARN"]

# Prompt v1, from docs/adr/0004 (same text as evals/run.py)
PROMPT = """Você é um assistente que responde SOMENTE com base nos trechos abaixo, extraídos dos arquivos do usuário.
Regras:
- Responda sempre em português, de forma direta (não comece com "Sim," nem repita a pergunta).
- Use apenas informações presentes nos trechos. Não use conhecimento externo.
- Se a resposta não estiver nos trechos, responda exatamente: "Não encontrado nos seus arquivos." e nada mais.
- Não mencione "resultados da busca" nem como o sistema funciona.
Trechos:
$search_results$
$output_format_instructions$"""

# Bedrock's own fallback when it finds nothing to answer from; the prompt can't change it.
BEDROCK_FALLBACK = "Sorry, I am unable to assist you with this request."
NOT_FOUND = "Não encontrado nos seus arquivos."

client = boto3.client("bedrock-agent-runtime")


def handler(event, context):
    # API Gateway passes the request body as a JSON string.
    question = json.loads(event["body"])["question"]
    response = client.retrieve_and_generate(
        input={"text": question},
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
    answer = response["output"]["text"]
    if answer == BEDROCK_FALLBACK:
        return {"answer": NOT_FOUND, "citations": []}

    citations = []
    for citation in response["citations"]:
        for ref in citation["retrievedReferences"]:
            page = ref["metadata"].get("x-amz-bedrock-kb-document-page-number")
            citations.append({
                "file": ref["location"]["s3Location"]["uri"].split("/")[-1],
                "page": int(page) if page else None,
                "excerpt": ref["content"]["text"],
            })
    return {"answer": answer, "citations": citations}
