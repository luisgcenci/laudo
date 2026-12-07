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

### Requirement: Form to upload a PDF
`POST /documents/upload` with `{"name": ..., "size": ...}` SHALL return `{"url": ..., "fields": {...}}`, a presigned
S3 POST for key `name` at the top level of the documents bucket, valid for 5 minutes, that S3 accepts only with
`Content-Type: application/pdf` and exactly `size` bytes. A `name` not ending in `.pdf` (any case) or holding `/`
SHALL get 400. A `size` that doesn't fit in `max_bytes - used_bytes` SHALL get 413. An existing file with the same
name SHALL be replaced by the upload.

#### Scenario: Upload a PDF
- **WHEN** a logged-in user asks for a form for `Teste.pdf` with its size and posts the file with it within 5 minutes
- **THEN** S3 answers 204 and `GET /documents` lists `Teste.pdf`

#### Scenario: Not a PDF
- **WHEN** the name is `notas.docx` or `pages/x.pdf`
- **THEN** the response is 400 and no form is returned

#### Scenario: Doesn't fit
- **WHEN** `size` is more than `max_bytes - used_bytes`
- **THEN** the response is 413 and no form is returned

#### Scenario: Bigger than declared
- **WHEN** the file posted with the form has more bytes than `size`
- **THEN** S3 refuses it and nothing is stored
