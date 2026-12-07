## Why

The sidebar can list conversations but can't show one: there's no way to get a conversation's turns back with their
citations. And so far any `conversation_id` is trusted, so whoever knows an id could read or extend it. Before ids are
handed out by the list, the backend has to check that the conversation belongs to the caller.

## What Changes

- `conversations/repository.py`: `get_conversation(table, id)`, one Query on `PK` with no `SK` condition: META comes
  first (`META` sorts before `TURN#`), then the turns in order. It replaces `get_turns`; no new IAM permission.
- `conversations/service.py`: `get_conversation(table, user, id)` returns `{id, title, turns: [{question, answer,
  citations}]}`, or raises `ConversationNotFound` (a plain exception in the service) when there's no META or its `user` isn't the caller (same answer for
  both, so ids can't be probed). `get_history` goes through it, so `/ask` gets the same check.
- `conversations/router.py`: `GET /conversations/{id}`.
- `main.py`: an exception handler turns `ConversationNotFound` into 404, so the services don't depend on FastAPI.
- README: `curl` for it.

## Out of scope

- The sidebar and reopening in the page (next change).
- A 403 instead of 404, paging long conversations, deleting.

## Outcome

Emulator run: own id returned title and turns with citations; another user's or a made-up id got 404 on both
`GET /conversations/{id}` and `/ask`, with no Bedrock call. The user approved it.
