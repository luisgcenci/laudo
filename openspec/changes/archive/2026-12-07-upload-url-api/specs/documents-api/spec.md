## MODIFIED Requirements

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

## ADDED Requirements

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
