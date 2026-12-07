## Why

Saved conversations can't be found again: there's no way to ask "which conversations does this user have?". The
table is keyed by conversation, so listing by user needs an index (planned in ADR 0018, now on the last message: ADR 0021), and an endpoint the sidebar
can call. First of three steps: list (this), open one with the ownership check, then the sidebar.

## What Changes

- Ordered by last message: META gets `updated_at`, set when the conversation starts and again on every turn
  (`conversations/repository.py`: `put_meta` writes it, new `touch(table, id, at)` updates it; `save_turn` calls it).
- `infra/dynamodb.tf`: GSI `by-user` on `user` (hash) + `updated_at` (range), projection ALL. Only META items have
  those attributes, so only they are in it. META items saved before this change have no `updated_at`, so they don't
  show (test data only).
- `infra/lambda.tf`: `dynamodb:UpdateItem` on the table, and `dynamodb:Query` also on its indexes.
- ADR 0021 supersedes 0018: same table and keys, index on `user` + `updated_at` instead of `created_at`.
- `conversations/repository.py`: `list_conversations(table, user)`, one Query on `by-user`, newest first.
- `conversations/service.py` + new `conversations/router.py`: `GET /conversations` returns
  `{"conversations": [{"id", "title", "updated_at"}]}` for the caller (`current_user`). `main.py` includes the router.
- `laudo-eval` inline policy: UpdateItem on the table, Query on its indexes (run by the user). `docs/adr/README.md`.

## Out of scope

- Opening a conversation and the ownership check (next change), the sidebar (the one after).
- Paging (one Query returns up to 1 MB, thousands of META items), deleting, renaming.

## Outcome

- Emulator run (moto, same index): newest first, a follow-up moves an older conversation to the top, other users' never shown.
- User updated `laudo-eval`, applied the index and the Lambda, and `GET /conversations` worked with a real token.
