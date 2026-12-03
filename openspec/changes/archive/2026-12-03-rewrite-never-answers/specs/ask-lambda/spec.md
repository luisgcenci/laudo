## MODIFIED Requirements

### Requirement: Follow-up questions with history
`POST /ask` SHALL accept an optional `history` in the body, a list of earlier turns
`{"question": "...", "answer": "..."}` in order. When `history` is not empty, the backend SHALL first rewrite the
question into a standalone Portuguese question with one Bedrock `Converse` call to the model in `LAUDO_MODEL_ARN`,
using the rewrite prompt from ADR 0017, print it to the logs, and ask that question instead. The response SHALL have
the same shape as without `history`. The backend SHALL NOT store the history.

#### Scenario: Follow-up that refers to an earlier answer
- **WHEN** the body is `{"question": "e qual o prazo mínimo dela?", "history": [{"question": "O que é vida útil de projeto?", "answer": "..."}]}`
- **THEN** the logs show a standalone question about the minimum design service life, and the response is `{"answer": ..., "citations": [...]}` for it

#### Scenario: Follow-up whose answer is already in the conversation
- **WHEN** the question is "e a partir de quando esses prazos começam a contar?" and the earlier answer already says when
- **THEN** the logs show a question about when the guarantee periods start, not an answer

#### Scenario: Message that is not a question about the files
- **WHEN** the question is "oi" or "obrigado" and `history` has an earlier turn
- **THEN** the logs show it unchanged, and it is asked as it is, not as the earlier topic

#### Scenario: No history
- **WHEN** the body has no `history`, or an empty one
- **THEN** no `Converse` call is made and the question goes to RetrieveAndGenerate as it is

#### Scenario: Turn without an answer
- **WHEN** a turn in `history` has no `answer`
- **THEN** the response is 422 and Bedrock is not called
