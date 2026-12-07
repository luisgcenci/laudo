## Why

Turns are saved now, but the backend still uses the `history` the client sends to rewrite follow-ups. So there are
two copies of the conversation that can disagree, and every request carries the whole conversation. The saved one
should be the only source: the client sends the id, the backend reads the turns.

## What Changes

- `conversations/repository.py`: `get_turns(table, id)`, one Query on `PK` for `TURN#` items, in order.
  `count_turns` goes away.
- `conversations/service.py`: `get_history(table, id)` returns `[{question, answer}]` (no citations; the rewrite
  doesn't need them). `save_turn` takes the turn number again, now from that saved history (`len + 1`).
- `ask/`: `history` and `Turn` leave `AskRequest`; with a `conversation_id`, `ask/service.py` gets the history from
  `conversations.get_history`, then rewrites and saves as today. `rewrite` reads dicts instead of `Turn` objects.
- `AiChat.tsx`: sends only `question` and `conversation_id`.
- ADR 0020 supersedes 0013 (history read from the table, not sent by the client); Current setup row.

## Out of scope

- Checking that the conversation belongs to the caller (one user today).
- An unknown `conversation_id`: treated as a conversation with no turns.
- Limiting how many turns go to the rewrite; listing and reopening conversations.

## Outcome

Fake-table run: follow-ups rewritten from the saved turns, a stray `history` ignored, turns TURN#0001..0003. The user's
local check looked good.
