## Why

An uploaded PDF is split into pages automatically, but the chat can't find it until an ingestion job runs, and Dad
can't see where a file is: still being split, waiting to be indexed, or ready. The user asked whether a status on
Dados and a "Sincronizar com IA" button solve the same problem: they do, so they are one change. Last step of the
upload flow chosen on 2026-12-07 (split on upload, index on demand), with its ADR.

## What Changes

- `documents/split.py`: after the last page, write an empty marker `split-done/<file>.done`. Pages are written one by
  one, so "a page exists" doesn't mean "split finished"; the marker does. It's outside `pages/` (never indexed) and
  under a prefix (not listed on Dados); `.done`, not `.pdf`, so it doesn't fire the upload event. `infra/lambda_split.tf`:
  `s3:PutObject` on `split-done/*`.
- Status per file, worked out on each `GET /documents` from S3 times and the ingestion jobs (no table):
  - `processing`: no marker newer than the PDF (not split yet, still splitting, or a replacement being split).
  - `pending`: split, but the marker is newer than the start of the last `COMPLETE` ingestion job.
  - `ready`: the last `COMPLETE` job started after the marker was written.
- `documents/service.py`:
  - the recursive listing that sums `used_bytes` also keeps each object's `LastModified` (originals and markers), so
    the status costs no extra S3 requests;
  - `ListIngestionJobs` (newest first, 10) gives the last `COMPLETE` job's start and whether one is `STARTING` or
    `IN_PROGRESS`;
  - `GET /documents` adds `"status"` to each document and `"syncing": true|false`;
  - `POST /documents/sync` calls `StartIngestionJob` and answers 202; if one is already running Bedrock refuses
    (one job per Knowledge Base) and the API answers 409 (`SyncRunning`, handler in `main.py`);
  - a `bedrock-agent` client via `Depends`, like `s3`.
- Config: `LAUDO_DATA_SOURCE_ID` env var (Lambda from the Terraform data source, `backend/.env.local`, README).
  `infra/lambda_api.tf`: `bedrock:StartIngestionJob` and `bedrock:ListIngestionJobs` on the Knowledge Base; same two
  for the `laudo-eval` permission set (run by the user).
- `Dados.tsx` (built for ~400 files, no automatic reloads, because each load lists the whole bucket):
  - a filter above the files (Mantine `SegmentedControl`) with counts: "Todos 400 · Processando 3 · Aguardando 12"; picking one
    shows only those files;
  - under each file name a small label only when it isn't ready: "Processando…" (grey) or "Aguardando sincronização"
    (yellow); ready files show nothing extra;
  - an "Atualizar" button in the header that reloads the list and statuses once; the page never reloads on its own;
  - a "Sincronizar com IA" button next to it, enabled when a file is `pending`; it shows "Indexando…" while `syncing`
    (as of the last load; "Atualizar" shows when it's done).
- ADR 0023: split on upload, index on demand, status from the split marker's time and the ingestion jobs; `docs/adr/README.md` list and a
  Current setup row.

## Out of scope

- Failure states: a split that fails stays "Processando…" (its error is in `laudo-split`'s logs); a PDF with no text
  at all (scanned) gets a marker and no pages, so it shows as ready with nothing to find; a failed ingestion job only
  leaves files "Aguardando" (its reason is in the console).
- Syncing automatically (on a schedule or after uploads), several files at once, deleting files.

## Outcome

Emulator run with a fake Bedrock: processing → pending → 202 and syncing → 409 → ready → processing after a replace.
Revised during the work: the 5-second polling was dropped (each load lists the whole bucket, and a failed split would
poll forever) for an "Atualizar" button; a filter with counts (Todos, Processando, Aguardando) and labels only on files
not ready, to scale to ~400 files; an "Indexando" notice and a tooltip on the disabled sync button. The first deploy
crashed Dados because the API still ran the old code (no `status`); a rebuild and apply fixed it. The user deployed
and tested the full flow.
