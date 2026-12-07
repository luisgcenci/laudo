# 0018. Store conversations in DynamoDB, one item per turn

- Date: 2026-12-03
- Status: superseded by 0021

## Context

Conversations must survive a reload so Dad can reopen old ones, kept forever, for one user (keyed by Cognito `sub`).
The backend reads a conversation's turns to rewrite follow-ups, and lists them newest first for the sidebar.

## Options considered

- S3, one JSON file per conversation: cheap and already used, but appending a turn rewrites the whole file and listing newest first means reading every file.
- Postgres (RDS/Aurora): flexible queries, but an always-on database (~$15+/month) and a VPC for one user.
- DynamoDB on-demand: serverless and pay-per-request like the rest of the stack; queries only by key, so the keys must fit the access patterns.

## Decision

DynamoDB table `laudo-conversations`. `PK = CONV#<id>`; `SK = META` (`title`, `created_at`, `user`) or `TURN#0001`…
(`question`, `answer`, `citations`). One Query on `PK` returns a conversation in order; one item per turn avoids the
400 KB item limit, so a conversation has no length limit. A GSI on `user` + `created_at` (only META has them) lists a
user's conversations newest first.

## Evidence

On-demand pricing (eu-central-1): about $1.5 per million writes, $0.3 per million reads, 25 GB storage always free.
For one user that is under $0.01/month. Judgement call on the options otherwise.
