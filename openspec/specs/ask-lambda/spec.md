# ask-lambda Specification

## Purpose
Answer one question with citations (file, page, excerpt) from a Lambda behind `POST /ask`, using the same Bedrock call as the eval runner.

## Requirements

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

### Requirement: Not-found answer in Portuguese
`POST /ask` SHALL return Bedrock's English fallback "Sorry, I am unable to assist you with this request." as
"Não encontrado nos seus arquivos."

#### Scenario: Question not covered by the files
- **WHEN** Bedrock answers with its English fallback
- **THEN** `answer` is "Não encontrado nos seus arquivos." and `citations` is empty

### Requirement: Same app in Lambda and locally
The backend SHALL be one FastAPI app that runs in the `laudo-api` Lambda through the Mangum adapter, and on the
laptop with `uvicorn`, from the same code. It SHALL be organized as in ADR 0019: one folder per feature, AWS clients
given to routes with FastAPI `Depends`, and features calling each other only through their `service.py`.

#### Scenario: Run locally
- **WHEN** the developer runs the app with `uvicorn` and `curl -X POST localhost:8000/ask -d '{"question": "..."}'`
- **THEN** the response is 200 with `{"answer": ..., "citations": [...]}`, as from the deployed API

### Requirement: Follow-up questions with history
When the body has a `conversation_id` whose conversation already has turns, the backend SHALL read those turns from
`laudo-conversations` and first rewrite the question into a standalone Portuguese question with one Bedrock
`Converse` call to the model in `LAUDO_MODEL_ARN`, using the rewrite prompt from ADR 0017, print it to the logs, and
ask that question instead. The client SHALL NOT send the history (ADR 0020). The response SHALL have the same shape as
for a first question. If that conversation doesn't exist or belongs to another user, the response SHALL be 404 and
Bedrock SHALL NOT be called.

#### Scenario: Follow-up that refers to an earlier answer
- **WHEN** the body is `{"question": "e qual o prazo mínimo dela?", "conversation_id": "<id>"}` and that conversation's turn is "O que é vida útil de projeto?"
- **THEN** the logs show a standalone question about the minimum design service life, and the response is `{"answer": ..., "citations": [...], "conversation_id": "<id>"}` for it

#### Scenario: Follow-up whose answer is already in the conversation
- **WHEN** the question is "e a partir de quando esses prazos começam a contar?" and the earlier answer already says when
- **THEN** the logs show a question about when the guarantee periods start, not an answer

#### Scenario: Message that is not a question about the files
- **WHEN** the question is "oi" or "obrigado" and the conversation has an earlier turn
- **THEN** the logs show it unchanged, and it is asked as it is, not as the earlier topic

#### Scenario: First question
- **WHEN** the body has no `conversation_id`
- **THEN** no `Converse` call is made and the question goes to RetrieveAndGenerate as it is

#### Scenario: Someone else's conversation
- **WHEN** the body has a `conversation_id` that belongs to another user, or that doesn't exist
- **THEN** the response is 404 and nothing is asked or saved

### Requirement: Save each turn
After answering, `POST /ask` SHALL save the turn in `laudo-conversations` (keys from ADR 0021) and return `conversation_id` with the answer. Without a `conversation_id` in the body it SHALL start a new conversation: a new id and a META item with the question cut to 60 characters as `title`, `created_at`, and the `sub` of the caller's ID token as `user`. Each turn SHALL be a `TURN#000N` item with the question, answer and citations, where N is the number of turns already saved in that conversation plus one.

#### Scenario: First question
- **WHEN** the body has no `conversation_id`
- **THEN** the response has a new `conversation_id`, and the table has its META item and `TURN#0001`

#### Scenario: Follow-up
- **WHEN** the body has that `conversation_id` and the conversation has one turn saved
- **THEN** the response has the same `conversation_id`, and the table has `TURN#0002` under it
