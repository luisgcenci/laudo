# documents-bucket Specification

## Purpose
Store Dad's files for the Knowledge Base in a private S3 bucket defined in Terraform.

## Requirements
### Requirement: Documents bucket made by Terraform
Dad's files SHALL be stored in the private S3 bucket `laudo-docs-<account id>`, defined in `infra/`.

#### Scenario: Files copied
- **WHEN** `aws s3 ls --recursive` runs on the old bucket and on `laudo-docs-<account id>`
- **THEN** both list the same files with the same sizes

#### Scenario: Bucket read directly
- **WHEN** anyone requests a file straight from the bucket URL without credentials
- **THEN** S3 answers 403

### Requirement: Browser uploads allowed
The documents bucket SHALL allow cross-origin `POST` from `http://localhost:5173` and the CloudFront address of the
web app, so the page can upload with the form from `POST /documents/upload`. It SHALL stay private.

#### Scenario: Upload from the web app
- **WHEN** the web app posts a PDF with a form from `POST /documents/upload`
- **THEN** the browser doesn't block the request for CORS

#### Scenario: Still private
- **WHEN** anyone requests a file straight from the bucket URL without credentials
- **THEN** S3 answers 403
