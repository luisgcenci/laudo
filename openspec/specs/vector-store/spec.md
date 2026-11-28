# vector-store Specification

## Purpose
The S3 vector index the Knowledge Base stores embedded chunks in, defined in Terraform.

## Requirements
### Requirement: Vector index made by Terraform
The S3 vector index `laudo-docs` in bucket `laudo-vectors-<account id>` SHALL be defined in `infra/`, with 1024
dimensions, float32 and cosine distance, and the Knowledge Base role `laudo-kb` SHALL be allowed to read and
write its vectors.

#### Scenario: Index matches the embeddings
- **WHEN** `aws s3vectors get-index` runs on `laudo-docs`
- **THEN** it shows dimension 1024, data type float32 and distance metric cosine
