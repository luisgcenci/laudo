# conversations-table Specification

## Purpose
Store conversations in a DynamoDB table defined in Terraform, so they survive a reload.

## Requirements

### Requirement: Conversations listed by user
`laudo-conversations` SHALL have a global secondary index `by-user` with `user` as hash key and `updated_at` as range key, so a user's conversations (their META items) can be read by last message with one Query. META's `updated_at` SHALL be set when the conversation starts and on every saved turn. The `laudo-api` role SHALL be allowed to Query the index and update items.

#### Scenario: Index exists
- **WHEN** `aws dynamodb describe-table --table-name laudo-conversations` runs after `terraform apply`
- **THEN** it shows index `by-user` with keys `user` (HASH) and `updated_at` (RANGE), status ACTIVE
