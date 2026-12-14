## REMOVED Requirements

### Requirement: Form to upload a PDF
**Reason**: Replaced by "Forms to upload a batch of PDFs", which takes several files and refuses work in progress.
**Migration**: Send `{"files": [{"name", "size"}]}`; a single file is a batch of one.

## ADDED Requirements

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
