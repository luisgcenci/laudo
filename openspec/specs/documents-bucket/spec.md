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
