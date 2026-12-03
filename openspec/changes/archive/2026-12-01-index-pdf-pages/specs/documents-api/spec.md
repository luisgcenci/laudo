## MODIFIED Requirements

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
