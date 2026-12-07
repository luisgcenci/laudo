# 0021. Conversations table: list by last message

- Date: 2026-12-07
- Status: accepted

## Context

ADR 0018 planned the list index on `user` + `created_at` (order by start). The sidebar should show the conversation
with the latest message first, like other chat apps.

## Options considered

- Index on `created_at`: free, but an old conversation with a new follow-up stays down the list.
- Index on `updated_at`, rewritten on META at every turn: one extra small write per question.

## Decision

Same table and keys as ADR 0018 (`PK = CONV#<id>`, `SK = META` or `TURN#0001`…, one item per turn). META also holds
`updated_at`, set at the start and on every turn. GSI `by-user` on `user` + `updated_at` (only META items have both)
lists a user's conversations by last message. Supersedes 0018.

## Evidence

One extra UpdateItem per question: about $1.5 per million, well under a cent a month for one user.
