# ask-lambda Specification

## Purpose
Answer one question with citations (file, page, excerpt) from a Lambda behind `POST /ask`, using the same Bedrock call as the eval runner.

## Requirements

### Requirement: Answer one question with citations
`POST /ask` in the backend FastAPI app SHALL read `{"question": "..."}` from the JSON request body and ask it with
Bedrock RetrieveAndGenerate, using the Knowledge Base and model from `LAUDO_KB_ID` and `LAUDO_MODEL_ARN`, 10 retrieved
chunks and prompt v1 from ADR 0004. It SHALL return `{"answer": "...", "citations": [...]}`, each citation
`{"file": ..., "page": ..., "excerpt": ...}`, where `file` and `page` come from the reference's `file` and `page`
metadata (the original PDF name and its page).

#### Scenario: Answer with sources
- **WHEN** a logged-in user sends a question covered by the files to `POST /ask`
- **THEN** the response has a Portuguese answer and one citation per retrieved reference

#### Scenario: Citation names the original file and page
- **WHEN** a reference comes from `pages/Unidade 1.pdf/4.pdf`
- **THEN** its citation is `{"file": "Unidade 1.pdf", "page": 4, ...}`

#### Scenario: Chunk without a page number
- **WHEN** a reference has no page metadata
- **THEN** its `page` is `null`

#### Scenario: Body without a question
- **WHEN** the body has no `question`
- **THEN** the response is 422 and Bedrock is not called

### Requirement: Not-found answer in Portuguese
`POST /ask` SHALL return Bedrock's English fallback "Sorry, I am unable to assist you with this request." as
"Não encontrado nos seus arquivos."

#### Scenario: Question not covered by the files
- **WHEN** Bedrock answers with its English fallback
- **THEN** `answer` is "Não encontrado nos seus arquivos." and `citations` is empty

### Requirement: Same app in Lambda and locally
The backend SHALL be one FastAPI app that runs in the `laudo-api` Lambda through the Mangum adapter, and on the
laptop with `uvicorn`, from the same code.

#### Scenario: Run locally
- **WHEN** the developer runs the app with `uvicorn` and `curl -X POST localhost:8000/ask -d '{"question": "..."}'`
- **THEN** the response is 200 with `{"answer": ..., "citations": [...]}`, as from the deployed API
