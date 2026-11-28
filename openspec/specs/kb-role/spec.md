# kb-role Specification

## Purpose
The IAM role the Knowledge Base runs as, defined in Terraform with only the access it needs.

## Requirements
### Requirement: Knowledge Base role made by Terraform
The role `laudo-kb`, defined in `infra/`, SHALL be assumable only by Bedrock in this account, and SHALL allow
embedding with Titan Text Embeddings v2 and reading the documents bucket `laudo-docs-<account id>`.

#### Scenario: Reads the documents bucket
- **WHEN** `s3:GetObject` on a file in `laudo-docs-<account id>` is simulated for `laudo-kb`
- **THEN** the result is `allowed`

#### Scenario: Nothing else
- **WHEN** `s3:GetObject` on a file in the old documents bucket is simulated for `laudo-kb`
- **THEN** the result is `implicitDeny`
