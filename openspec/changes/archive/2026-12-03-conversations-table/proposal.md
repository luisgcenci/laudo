## Why

Step 5 of the continuous chat, first part. Conversations live only in the browser and are gone after a reload; Dad
should be able to go back to older ones. Before any code can save them, the place they're saved in has to exist, and
the Lambda has to be allowed to use it.

## What Changes

- `infra/dynamodb.tf`: DynamoDB table `laudo-conversations`, on-demand billing, keys `PK` and `SK` (strings).
- `infra/lambda.tf`: the `laudo-api` role may `dynamodb:PutItem` and `dynamodb:Query` on that table only.
- `laudo-infra` gets DynamoDB table permissions on `laudo-*` tables (JSON to merge into the inline policy in IAM
  Identity Center); the first `apply` failed on `dynamodb:CreateTable` without them.
- ADR 0018: DynamoDB over S3 JSON files and Postgres, and the key design (below).

Key design (ADR 0018): one item per turn, grouped by conversation.
- `PK = CONV#<id>`, `SK = META`: `title` (first question, ~60 chars), `created_at`, `user` (Cognito `sub`).
- `PK = CONV#<id>`, `SK = TURN#0001`, `TURN#0002`…: `question`, `answer`, `citations`.
- Listing Dad's conversations newest first: a GSI on `user` + `created_at`, which only META items have. Added in the
  change that lists conversations, not now.

Expected cost: on-demand is per request, about $1.5 per million writes and $0.3 per million reads; one user asking a
few dozen questions a day is well under $0.01 a month. Storage is inside the always-free 25 GB.

## Out of scope

- Any backend or frontend code (saving, reading history, listing, the sidebar): the next changes.
- The GSI, deleting, expiry, backups.

## Outcome

- `laudo-infra` extended with DynamoDB table permissions on `laudo-*` (and log reading on `/aws/lambda/laudo-api`).
- `terraform apply` created `laudo-conversations` and gave `laudo-api` PutItem and Query on it.
