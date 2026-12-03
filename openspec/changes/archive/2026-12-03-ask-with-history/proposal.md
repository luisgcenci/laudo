## Why

The chat is one question, one answer. Dad wants to keep talking: ask "e o prazo dele?" after an answer, and come
back to a conversation days later and continue it. Retrieval takes one search string, so a follow-up like
"e o prazo dele?" finds nothing useful on its own; it has to become a full question first. Since old conversations
must continue (and will be saved later), the history is ours, not kept by Bedrock.

## What Changes

- `POST /ask` takes an optional `history`: all earlier turns of the conversation, in order, as
  `[{"question": "...", "answer": "..."}]` (plain text, no citations or excerpts). Without it, nothing changes.
- When `history` is not empty, the backend first makes one Haiku call with Bedrock `Converse` and a new rewrite
  prompt (v1, in ADR 0013), turning the new question into a standalone Portuguese question. That question then
  goes to `retrieve_and_generate` exactly as today (same prompt v1, top-k, citations, not-found string).
- The rewritten question is printed to the logs (CloudWatch / uvicorn), so we can see what was searched.
- The backend stays stateless: nothing is stored.
- No infra change: the Lambda role already allows `bedrock:InvokeModel` on the Haiku profile.
- ADR 0013 compares Bedrock sessions, our own history + rewrite, and `Retrieve` + `Converse`, and records the
  choice of sending the full history.

## Out of scope

- Any frontend change (step 2: the chat shows the conversation and sends `history`).
- Saving conversations (step 5, DynamoDB).
- Limiting or summarizing long histories, prompt caching: only once real conversations show the need.
- Multi-turn evals. Single-turn evals send no history, so they run unchanged.

## Success check

With `uvicorn` and curl: ask "O que é vida útil de projeto?", then "e qual o prazo mínimo dela?" with the first turn
as `history`. The log shows a standalone question, and the answer and citations match asking that question directly.
`evals/run.py` is unchanged and needs no rerun (no history means the same call as before).
