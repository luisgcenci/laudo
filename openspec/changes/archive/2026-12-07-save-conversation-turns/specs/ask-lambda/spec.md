## ADDED Requirements

### Requirement: Save each turn
After answering, `POST /ask` SHALL save the turn in `laudo-conversations` (keys from ADR 0018) and return `conversation_id` with the answer. Without a `conversation_id` in the body it SHALL start a new conversation: a new id and a META item with the question cut to 60 characters as `title`, `created_at`, and the `sub` of the caller's ID token as `user`. Each turn SHALL be a `TURN#000N` item with the question, answer and citations, where N is the number of turns already saved in that conversation plus one.

#### Scenario: First question
- **WHEN** the body has no `conversation_id`
- **THEN** the response has a new `conversation_id`, and the table has its META item and `TURN#0001`

#### Scenario: Follow-up
- **WHEN** the body has that `conversation_id` and one turn in `history`
- **THEN** the response has the same `conversation_id`, and the table has `TURN#0002` under it
