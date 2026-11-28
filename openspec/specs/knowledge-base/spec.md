# knowledge-base Specification

## Purpose
The Bedrock Knowledge Base and data source that index Dad's files, defined in Terraform.

## Requirements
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

### Requirement: App and evals use the Terraform Knowledge Base
The ask Lambda SHALL get its Knowledge Base id from the `laudo` Knowledge Base resource in `infra/`, and the eval
runner SHALL use the same Knowledge Base through `LAUDO_KB_ID`.

#### Scenario: Lambda configuration
- **WHEN** `terraform apply` has run
- **THEN** the Lambda's `LAUDO_KB_ID` equals the `kb_id` output

#### Scenario: Eval run on the new Knowledge Base
- **WHEN** the evals run with `LAUDO_KB_ID` set to the `kb_id` output
- **THEN** each answer is compared with the previous run, and any answer that got worse is listed in the change's Outcome
