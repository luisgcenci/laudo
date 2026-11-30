## ADDED Requirements

### Requirement: List the documents with login
`GET /documents` on the `laudo` HTTP API SHALL, only with a valid ID token from the `laudo-web` client, call the
`laudo-documents` Lambda and return `{"documents": [...]}`, one entry `{"name": ..., "size": ..., "modified": ...}`
per object in `laudo-docs-<account id>`, where `name` is the object key, `size` is in bytes and `modified` is the
ISO 8601 last-modified time. The Lambda SHALL only be allowed to list that bucket, not read the files.

#### Scenario: Logged-in request
- **WHEN** the user runs `curl <api-url>/documents -H "Authorization: <IdToken>"`
- **THEN** the response is 200 and lists the same files and sizes as `aws s3 ls --recursive` on the bucket

#### Scenario: No token
- **WHEN** the request has no `Authorization` header or an invalid token
- **THEN** the response is 401 and `laudo-documents` is not called
