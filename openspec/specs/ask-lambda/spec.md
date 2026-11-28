# ask-lambda Specification

## Purpose
Answer one question with citations (file, page, excerpt) from a Lambda behind `POST /ask`, using the same Bedrock call as the eval runner.

## Requirements

### Requirement: Answer one question with citations
The `laudo-ask` Lambda SHALL read `{"question": "..."}` from the API Gateway request body and ask it with Bedrock
RetrieveAndGenerate, using the Knowledge Base and model from `LAUDO_KB_ID` and `LAUDO_MODEL_ARN`, 10 retrieved chunks
and prompt v1 from ADR 0004. It SHALL return `{"answer": "...", "citations": [...]}`, each citation
`{"file": ..., "page": ..., "excerpt": ...}`, where `file` is the last part of the S3 URI and `page` comes from
`x-amz-bedrock-kb-document-page-number`.

#### Scenario: Answer with sources
- **WHEN** a logged-in user sends a question covered by the files to `POST /ask`
- **THEN** the response has a Portuguese answer and one citation per retrieved reference

#### Scenario: Chunk without a page number
- **WHEN** a reference has no page metadata
- **THEN** its `page` is `null`

### Requirement: Not-found answer in Portuguese
The Lambda SHALL return Bedrock's English fallback "Sorry, I am unable to assist you with this request." as
"Não encontrado nos seus arquivos."

#### Scenario: Question not covered by the files
- **WHEN** Bedrock answers with its English fallback
- **THEN** `answer` is "Não encontrado nos seus arquivos." and `citations` is empty
