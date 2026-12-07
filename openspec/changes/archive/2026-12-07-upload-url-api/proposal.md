## Why

Dad has to add his own PDFs from the web app, without the AWS CLI, and never past the 10 GB cap. The Lambda can't
receive the file itself (API Gateway takes at most 10 MB per request), so the browser uploads straight to S3 with a
short-lived signed form that the API only hands out when the file is a PDF and fits. Third of the upload steps; the
button on Dados is the next one.

## What Changes

- `POST /documents/upload` with `{"name": "x.pdf", "size": <bytes>}` (`documents/schemas.py`: `UploadRequest`).
  `documents/service.py` `upload_form(name, size, client)`:
  - `name` must end in `.pdf` (any case) and have no `/`, so it lands at the top level → else `NotPdf` → 400.
  - `used_bytes + size` must be at most `MAX_BYTES` → else `NoSpace` → 413.
  - Returns `{"url", "fields"}` from `generate_presigned_post`, valid 5 minutes, with two conditions S3 itself
    enforces: `Content-Type: application/pdf` and `content-length-range` equal to `size`. So the upload can't be bigger
    than what the API checked.
  - A file with the same name is replaced (S3 overwrites the key); the alert about it is in the button change.
- `main.py`: `NotPdf` → 400, `NoSpace` → 413, like `ConversationNotFound` (ADR 0019).
- `infra/lambda.tf`: `s3:PutObject` on the documents bucket's objects (the presigned form is signed with the Lambda's
  role, so the role needs it). Spec: the role can now add files, not only read them.
- `infra/documents.tf`: `aws_s3_bucket_cors_configuration` allowing `POST` from `http://localhost:5173` and the
  CloudFront address, so the browser may post to the bucket.
- README: `curl` for the form, and `curl -F` to upload with it; `laudo-eval` also needs `s3:PutObject` on the bucket
  to try it locally (the profile table).

## Out of scope

- The upload button and the replace alert (next change), splitting and indexing (later changes).
- Checking the file's bytes really are a PDF (a renamed file fails later at the split step), deleting files.
- Freeing the old file's size when replacing one (near the cap a replace can be refused), two uploads racing for the
  last bytes (one user), files over 5 GB (S3's limit for one POST, half the cap).

## Outcome

Emulator run (moto): `.docx` and `pages/x.pdf` → 400, over the cap → 413, a real PDF uploads with the form (204) and
is listed. The user ran it locally against `laudo-docs-692221162391`: the upload worked and a form with a smaller
`size` than the file was refused by S3. Names ending in `.PDF` (any case) are accepted here, but `split_pages.py`
only splits lowercase `.pdf`; the split-on-upload change handles any case.
