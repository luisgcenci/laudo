## MODIFIED Requirements

### Requirement: Answer one question with citations
`POST /ask` in the backend FastAPI app SHALL read `{"question": "..."}` from the JSON request body and ask it with
Bedrock RetrieveAndGenerate, using the Knowledge Base and model from `LAUDO_KB_ID` and `LAUDO_MODEL_ARN`, 10 retrieved
chunks, the answer prompt from ADR 0015 and temperature 0. It SHALL return `{"answer": "...", "citations": [...]}`, each citation
`{"file": ..., "page": ..., "excerpt": ...}`, where `file` and `page` come from the reference's `file` and `page`
metadata (the original PDF name and its page).

#### Scenario: Answer with sources
- **WHEN** a logged-in user sends a question covered by the files to `POST /ask`
- **THEN** the response has a Portuguese answer that starts with the content itself, not with an expression that confirms or agrees with the question and one citation per retrieved reference

#### Scenario: Citation names the original file and page
- **WHEN** a reference comes from `pages/Unidade 1.pdf/4.pdf`
- **THEN** its citation is `{"file": "Unidade 1.pdf", "page": 4, ...}`

#### Scenario: Chunk without a page number
- **WHEN** a reference has no page metadata
- **THEN** its `page` is `null`

#### Scenario: Body without a question
- **WHEN** the body has no `question`
- **THEN** the response is 422 and Bedrock is not called
