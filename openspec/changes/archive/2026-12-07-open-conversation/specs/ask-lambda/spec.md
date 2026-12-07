## MODIFIED Requirements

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
