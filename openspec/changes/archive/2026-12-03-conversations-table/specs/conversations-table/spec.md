## ADDED Requirements

### Requirement: Conversations table made by Terraform
Conversations SHALL be stored in the DynamoDB table `laudo-conversations`, defined in `infra/`, with on-demand billing and string keys `PK` and `SK` as described in ADR 0018. Only the `laudo-api` Lambda role SHALL be allowed to write and query it, besides the `laudo-infra` profile.

#### Scenario: Table exists
- **WHEN** `aws dynamodb describe-table --table-name laudo-conversations --profile laudo-infra` runs after `terraform apply`
- **THEN** it shows keys `PK` (HASH) and `SK` (RANGE) and billing mode `PAY_PER_REQUEST`

#### Scenario: Lambda allowed only on this table
- **WHEN** the `laudo-api` role policy is read
- **THEN** it allows `dynamodb:PutItem` and `dynamodb:Query` on `laudo-conversations` and on no other table
