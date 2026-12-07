# documents-api Specification

## Purpose
List the files in the documents bucket over HTTPS: `GET /documents` on the `laudo` HTTP API, only with a valid ID token.

## Requirements

### Requirement: List the documents
`GET /documents` on the `laudo-api` app SHALL return `{"documents": [...]}`, one entry
`{"name": ...}` per object at the top level of the bucket named by `LAUDO_DOCS_BUCKET` (`laudo-docs-<account id>` in
the Lambda), where `name` is the object key. Objects under a prefix (the `pages/` copies) SHALL NOT be listed. The
`laudo-api` role SHALL only be allowed to list that bucket and read its objects, not change them.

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
