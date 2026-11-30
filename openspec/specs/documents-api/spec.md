# documents-api Specification

## Purpose
List the files in the documents bucket over HTTPS: `GET /documents` on the `laudo` HTTP API, only with a valid ID token.

## Requirements

### Requirement: List the documents
`GET /documents` on the `laudo-api` app SHALL return `{"documents": [...]}`, one entry
`{"name": ...}` per object in the bucket named by `LAUDO_DOCS_BUCKET` (`laudo-docs-<account id>` in the Lambda),
where `name` is the object key. The `laudo-api` role SHALL only be allowed to list that bucket, not read the files.

#### Scenario: Logged-in request
- **WHEN** the user runs `curl <api-url>/documents -H "Authorization: <IdToken>"`
- **THEN** the response is 200 and lists the same file names as `aws s3 ls --recursive` on the bucket

#### Scenario: No token
- **WHEN** the request has no `Authorization` header or an invalid token
- **THEN** the response is 401 and `laudo-api` is not called
