## Why

Dad will upload his own PDFs from the Dados page, and the bucket is capped at 10 GB to keep the S3 cost of the MVP
under control. Before any upload, the app has to know how much is used and what the cap is, so the page can show
"used / free / max" and the upload (a later change) can refuse a file that doesn't fit. First of the upload steps:
usage in the API (this), the storage bar on Dados, the upload URL, the upload button, splitting each upload into
pages, and the sync button.

## What Changes

- `documents/service.py`: `MAX_BYTES = 10 * 1024**3` (10 GB). `list_documents` also returns `used_bytes`, the size of
  everything in the bucket (originals, `pages/` copies and their metadata, the marker), and `max_bytes`.
- `used_bytes` needs a second, recursive listing: the existing call only sees the top level. The `pages/` copies are
  more than 1000 objects, so it goes through boto3's `list_objects_v2` paginator (one request per 1000 objects).
- `GET /documents` answers `{"documents": [{"name"}], "used_bytes": ..., "max_bytes": ...}`. The frontend works out
  "free" as `max_bytes - used_bytes`.
- README: the `curl` example shows the new fields.

## Out of scope

- Showing it on Dados (next change), uploading, the cap check on upload.
- Size per file, a cap per user (there's one user), a configurable cap (it's a constant).

## Outcome

Emulator run (moto): 2 originals, 1500 page copies and the marker, so more than one page of results; `used_bytes`
matched the total. The user ran it locally against the real bucket: `used_bytes` matched
`aws s3 ls --recursive --summarize`. Running it locally needed `s3:ListBucket` on the documents bucket in the
`laudo-eval` permission set; the README's profile table now says so.
