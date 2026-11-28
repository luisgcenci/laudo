## ADDED Requirements

### Requirement: Knowledge Base made by Terraform
The Knowledge Base `laudo` SHALL be defined in `infra/`, run as role `laudo-kb`, embed with Titan Text Embeddings v2
(1024, float32), store vectors in index `laudo-docs`, and read Dad's files from `laudo-docs-<account id>` through
one data source.

#### Scenario: Files indexed
- **WHEN** an ingestion job runs on the data source
- **THEN** it ends `COMPLETE` with every PDF in the bucket indexed and none failed

#### Scenario: Retrieval from the new bucket
- **WHEN** `retrieve` runs on the new KB with a question from the eval set
- **THEN** the chunks returned come from `s3://laudo-docs-<account id>/`
