## Why

A PDF uploaded from Dados is stored but never searchable: splitting it into text pages is still a script the user
runs by hand. The chosen flow (decision on 2026-12-07) is: each upload is split automatically, and a "Sincronizar com
IA" button indexes (next change). Splitting one file never conflicts with another, so it fits an S3 event; indexing
has one job per Knowledge Base at a time, so it stays a button.

## What Changes

- `backend/app/documents/split.py` (an event handler of the documents feature, not a route): `handler(event,
  context)` for S3 events. For each record (key URL-decoded), only a top-level key ending in `.pdf` in any case: delete what is under `pages/<file>/` (a replaced file with fewer pages
  leaves no stale pages), then write `pages/<file>/<n>.txt` + `.txt.metadata.json` for each page with text, as the
  script does today.
- `infra/lambda_split.tf` (layout from `infra-by-resource`): Lambda `laudo-split` (Python 3.13, same zip as `laudo-api`,
  handler `app.documents.split.handler`, 1024 MB, 5 min), its role `laudo-split` (read the bucket's objects, list
  `pages/`, write and delete under `pages/`, its own logs) and the permission for S3 to invoke it.
- `infra/s3_documents.tf`: `aws_s3_bucket_notification` on `ObjectCreated:*` with two filter rules, suffix `.pdf` and
  suffix `.PDF` (one notification per bucket, so it sits with the bucket). The Lambda only writes `.txt` and `.json`,
  so it can't trigger itself.
- `backend/pyproject.toml`: `pypdf` moves from dev to the Lambda dependencies (pure Python, small).
- `backend/scripts/split_pages.py` is removed, and the marker `split-pages/last-run` with it (the user deletes the
  object). Re-splitting everything, when needed: copy the originals onto themselves, which fires the event again.
- README "New documents": upload from Dados (or `aws s3 cp`), then start the ingestion job; how to re-split all.

## Out of scope

- Indexing (the sync button, next change, with the ADR for this flow).
- Mixed-case suffixes like `.Pdf` (S3's suffix filter is case-sensitive; those upload but aren't split).
- Deleting an original's pages when the original is deleted (no delete yet), scanned pages (Textract), retries or a
  dead-letter queue (a failed split shows in the Lambda's logs; uploading again retries it).

## Outcome

Emulator run: a `Teste Grande.PDF` event wrote 22 `.txt` pages; replaced by a 6-page version, only pages 1-6 remained;
`pages/x.pdf` and `notas.docx` were ignored. Paused once to reorganize `infra/` by resource (`infra-by-resource`),
then resumed in that layout (`lambda_split.tf`, notification in `s3_documents.tf`, handler in
`app/documents/split.py`). The user deployed it, and a PDF uploaded from Dados got its pages under `pages/`.
