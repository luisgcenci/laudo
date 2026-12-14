# documents-api Specification

## Purpose
List the files in the documents bucket over HTTPS: `GET /documents` on the `laudo` HTTP API, only with a valid ID token.

## Requirements

### Requirement: List the documents
`GET /documents` on the `laudo-api` app SHALL return `{"documents": [...]}`, one entry `{"name": ...}` per object at
the top level of the bucket named by `LAUDO_DOCS_BUCKET` (`laudo-docs-<account id>` in the Lambda), where `name` is
the object key. Objects under a prefix (the `pages/` copies) SHALL NOT be listed. The `laudo-api` role SHALL be
allowed to list that bucket, read its objects and add objects, not delete them.

#### Scenario: Logged-in request
- **WHEN** the user runs `curl <api-url>/documents -H "Authorization: <IdToken>"`
- **THEN** the response is 200 and lists the same file names as `aws s3 ls` (not recursive) on the bucket

#### Scenario: No token
- **WHEN** the request has no `Authorization` header or an invalid token
- **THEN** the response is 401 and `laudo-api` is not called

### Requirement: Link to open a document
`GET /documents/{name}` on the `laudo-api` app SHALL return `{"url": ...}`, a presigned S3 `GetObject` URL for the
object `name` in the documents bucket that expires after 5 minutes. The bucket itself SHALL stay private.

#### Scenario: Open a file
- **WHEN** a logged-in user requests `GET /documents/Unidade%201.pdf` and opens the returned `url` within 5 minutes
- **THEN** the file downloads (or the browser shows it)

#### Scenario: Expired link
- **WHEN** the `url` is opened more than 5 minutes after it was returned
- **THEN** S3 answers 403

### Requirement: Storage used and cap
The `GET /documents` response SHALL also hold `used_bytes`, the total size of every object in the documents bucket
(including the `pages/` copies), and `max_bytes`, the storage cap of 10 GB (10 × 1024³ bytes).

#### Scenario: Storage used
- **WHEN** a logged-in user requests `GET /documents`
- **THEN** `used_bytes` equals the Total Size of `aws s3 ls --recursive --summarize` on the bucket, and `max_bytes` is 10737418240

### Requirement: Status of each file
Each entry of `GET /documents` SHALL hold `status`: `processing` when the marker `split-done/<name>.done` doesn't
exist or is older than the file, `pending` when the marker is newer than the start of the last `COMPLETE` ingestion
job of the data source, and `ready` otherwise. The response SHALL also hold `syncing`, true while an ingestion job is
`STARTING` or `IN_PROGRESS` or `flags/sync-wanted` exists.

#### Scenario: Just uploaded
- **WHEN** a PDF was uploaded and `laudo-split` hasn't finished writing its pages
- **THEN** its `status` is `processing`, even if some pages are already written

#### Scenario: Split, not indexed
- **WHEN** all its pages and its marker are written and no ingestion job has completed since
- **THEN** its `status` is `pending`

#### Scenario: Indexed
- **WHEN** an ingestion job that started after its marker was written has completed
- **THEN** its `status` is `ready`

### Requirement: Forms to upload a batch of PDFs
`POST /documents/upload` with `{"files": [{"name": ..., "size": ...}, ...]}` SHALL return `{"forms": [{"name": ...,
"url": ..., "fields": {...}}, ...]}`, one presigned S3 POST per file for key `name` at the top level of the documents
bucket, valid for 5 minutes, that S3 accepts only with `Content-Type: application/pdf` and exactly `size` bytes. The
batch SHALL be refused as a whole, with no forms: 400 if any `name` doesn't end in `.pdf` or `.PDF` or holds `/`; 413
if the sizes together don't fit in `max_bytes - used_bytes`; 409 while a file is `processing` or an ingestion job is
running. An existing file with the same name SHALL be replaced by its upload.

#### Scenario: Upload two PDFs
- **WHEN** a logged-in user asks for forms for `A.pdf` and `B.PDF` and posts each file with its form within 5 minutes
- **THEN** S3 answers 204 for both and `GET /documents` lists both

#### Scenario: One isn't a PDF
- **WHEN** the batch holds `A.pdf` and `notas.docx`, `x.Pdf` or `pages/x.pdf`
- **THEN** the response is 400 and no form is returned

#### Scenario: Doesn't fit
- **WHEN** the sizes together are more than `max_bytes - used_bytes`
- **THEN** the response is 413 and no form is returned

#### Scenario: Work in progress
- **WHEN** a file is still `processing` or an ingestion job is running
- **THEN** the response is 409 and no form is returned

#### Scenario: Bigger than declared
- **WHEN** a file posted with its form has more bytes than its `size`
- **THEN** S3 refuses it and nothing is stored

### Requirement: Sync after a batch
`POST /documents/sync` SHALL write `flags/sync-wanted` and answer 202. If no file is `processing` it SHALL then start
an ingestion job and delete the flag; otherwise the last split does (knowledge-base spec). The `laudo-api` role SHALL be
allowed to write and delete `flags/*`.

#### Scenario: Batch already split
- **WHEN** no file is `processing` and the user requests `POST /documents/sync`
- **THEN** the response is 202, a job starts and the flag is gone

#### Scenario: Batch still splitting
- **WHEN** a file is `processing` and the user requests `POST /documents/sync`
- **THEN** the response is 202, no job starts and `GET /documents` shows `syncing: true`
