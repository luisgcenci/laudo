## Why

Step 5 of the continuous chat, second part. The table exists, but nothing is written to it: every question and
answer is still lost on reload. Each turn has to be saved as it happens, under the user who asked it, before
anything can be read back or listed.

## What Changes

- `POST /ask` takes an optional `conversation_id` and returns it with the answer: `{answer, citations, conversation_id}`.
- New feature `backend/app/conversations/` (ADR 0019): `repository.py` has the table (`@cache`, like the clients)
  and writes the items; `service.py` has `save_turn(...)` and hands the table on as the dependency `ask` uses, so
  `ask` never imports the repository. `ask/service.py` calls `save_turn` after every answer, "Não encontrado" too:
  - no `conversation_id`: new uuid, and a META item (`title` = question cut to 60 chars, `created_at`, `user`);
  - always: a `TURN#000N` item with the question, answer and citations; N = turns already saved + 1 (counted in the table, so a short `history` can't overwrite a turn).
- The user: a `current_user` dependency (`app/auth.py`) returns the `sub` in the ID token the frontend already
  sends (`Authorization`), read from the token's payload. In the Lambda, API Gateway has already checked the token;
  locally nothing checks it (fine for local dev).
- Table name `laudo-conversations` written in the code (fixed name, no env var needed).
- `AiChat.tsx`: keeps the returned `conversation_id`, sends it with the next question, and "Nova conversa" clears it.
  Without this every question would become its own conversation.
- `laudo-eval` (the local backend's profile) gets `dynamodb:PutItem` and `dynamodb:Query` on the table.

## Out of scope

- Reading history from the table (next change; the client still sends `history`), listing and reopening.
- Errors when saving: if DynamoDB fails, the request fails.

## Outcome

- Local check found a bug: a follow-up sent without `history` was numbered `TURN#0001` and overwrote the first turn.
  Fixed by counting the saved turns in the table (`count_turns`); a fake-table run gave META + TURN#0001..0003.
- Backend built and `terraform apply` done by the user.
