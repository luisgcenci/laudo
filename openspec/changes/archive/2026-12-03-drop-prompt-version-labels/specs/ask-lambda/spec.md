## MODIFIED Requirements

### Requirement: Answer one question with citations
`POST /ask` in the backend FastAPI app SHALL read `{"question": "..."}` from the JSON request body and ask it with
Bedrock RetrieveAndGenerate, using the Knowledge Base and model from `LAUDO_KB_ID` and `LAUDO_MODEL_ARN`, 10 retrieved
chunks and the answer prompt from ADR 0004. It SHALL return `{"answer": "...", "citations": [...]}`, each citation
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

### Requirement: Follow-up questions with history
`POST /ask` SHALL accept an optional `history` in the body, a list of earlier turns
`{"question": "...", "answer": "..."}` in order. When `history` is not empty, the backend SHALL first rewrite the
question into a standalone Portuguese question with one Bedrock `Converse` call to the model in `LAUDO_MODEL_ARN`,
using the rewrite prompt from ADR 0014, print it to the logs, and ask that question instead. The response SHALL have
the same shape as without `history`. The backend SHALL NOT store the history.

#### Scenario: Follow-up that refers to an earlier answer
- **WHEN** the body is `{"question": "e qual o prazo mínimo dela?", "history": [{"question": "O que é vida útil de projeto?", "answer": "..."}]}`
- **THEN** the logs show a standalone question about the minimum design service life, and the response is `{"answer": ..., "citations": [...]}` for it

#### Scenario: Message that is not a question about the files
- **WHEN** the question is "oi" or "obrigado" and `history` has an earlier turn
- **THEN** the logs show it unchanged, and it is asked as it is, not as the earlier topic

#### Scenario: No history
- **WHEN** the body has no `history`, or an empty one
- **THEN** no `Converse` call is made and the question goes to RetrieveAndGenerate as it is

#### Scenario: Turn without an answer
- **WHEN** a turn in `history` has no `answer`
- **THEN** the response is 422 and Bedrock is not called
