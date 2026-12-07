# 0020. Read the conversation history from the table, not from the client

- Date: 2026-12-07
- Status: accepted

## Context

ADR 0013 had the client send the full history with each question and the backend store nothing. Since ADR 0018 every
turn is saved in `laudo-conversations`, so the history now exists twice and the two copies can disagree.

## Options considered

- Keep the client's `history`: no extra read, but two sources of truth and the whole conversation in every request.
- Read it from the table by `conversation_id`: one Query per follow-up; the saved conversation is the only source.

## Decision

The client sends only `question` and `conversation_id`. The backend reads the conversation's turns from the table,
rewrites follow-ups with them (prompt from ADR 0017), and numbers the new turn from them. Supersedes 0013.

## Evidence

None, judgement call. One Query per follow-up costs well under a cent a month for one user (ADR 0018 pricing).
