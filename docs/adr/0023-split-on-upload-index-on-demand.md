# 0023. Split on upload, index on demand

- Date: 2026-12-14
- Status: superseded by 0024

## Context

Uploads from Dados must become searchable. Only `pages/` is indexed (ADR 0022), so each PDF is split before an
ingestion job runs. Bedrock runs one ingestion job per Knowledge Base at a time and `StartIngestionJob` at most once
every 10 seconds (not adjustable), and Dad needs to see where each file is.

## Options considered

- Split and index on every upload: several uploads collide on the one-job limit; needs a queue and retries
- One button that splits and indexes: a split can take longer than API Gateway's 30 s, so it needs an async Lambda
- Split on upload (S3 event, `laudo-split`), index when the user clicks "Sincronizar com IA": splits never conflict, one job per batch
- Sync on a schedule: runs when nothing changed, and Dad doesn't know when a file becomes searchable

## Decision

Split each upload by S3 event; start the ingestion job from a button (`POST /documents/sync`). Each file's status
comes from S3 times and the ingestion jobs, no table: `split-done/<file>.done` newer than the file means split, and
a `COMPLETE` job started after that marker means indexed.

## Evidence

Bedrock quotas (docs.aws.amazon.com/general/latest/gr/bedrock.html); the user's choice on 2026-12-07; an upload from
Dados got its pages within a minute (`split-on-upload`). Emulator run: processing → pending → syncing → ready, 409
while a job runs.
