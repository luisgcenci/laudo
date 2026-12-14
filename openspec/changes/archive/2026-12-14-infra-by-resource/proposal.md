## Why

`infra/` grew one file per feature, and it's getting hard to find things: the API Gateway's permission to call
`laudo-api` is in `api.tf`, the web bucket and CloudFront share `web.tf`, and outputs are spread over four files.
With a second Lambda and a bucket notification coming (split-on-upload), it would only get worse. The user wants the
infra organized by resource. Same resources, nothing in AWS changes.

## What Changes

Files only, no resource renamed, so `terraform plan` shows no changes (no `moved` blocks needed):

| new file | holds | from |
|---|---|---|
| `main.tf` | `terraform` block and provider | `main.tf` |
| `variables.tf` | `model_arn` | `main.tf` |
| `locals.tf` | caller identity, `account_id` | `main.tf` |
| `outputs.tf` | every output | `api.tf`, `cognito.tf`, `kb.tf`, `web.tf` |
| `lambda_api.tf` | the package (`archive_file`), `laudo-api` role, policy, function, API Gateway's invoke permission | `lambda.tf`, `api.tf` |
| `apigateway.tf` | HTTP API, authorizer, integration, routes, stage | `api.tf` |
| `s3_documents.tf` | documents bucket and its CORS | `documents.tf` |
| `s3_web.tf` | web bucket and its policy | `web.tf` |
| `cloudfront.tf` | origin access control and distribution | `web.tf` |
| `bedrock_kb.tf` | Knowledge Base role, policy, KB, data source | `kb.tf` |
| `s3_vectors.tf` | vector bucket and index | `vectors.tf` |
| `cognito.tf`, `dynamodb.tf` | unchanged, minus outputs | |

- `AGENTS.md`: the layout rule, one line: one file per AWS resource kind; a Lambda's file holds its role, policy and
  invoke permission; a bucket's file holds its settings (CORS, policy, notifications).
- The split-on-upload work is stashed (`git stash list`: "split-on-upload (in progress, not deployed)"). When it's
  resumed, it follows this layout: `lambda_split.tf` (role, policy, function, S3's invoke permission), the bucket
  notification in `s3_documents.tf`, and the handler at `backend/app/documents/split.py`
  (`app.documents.split.handler`) instead of `app/split/handler.py`.

## Out of scope

- Terraform modules, renaming resources, remote state, any change to what is deployed.

## Outcome

40 blocks moved by script with their comments; the same 417 non-empty lines before and after. Hand edits: one comment
in `lambda_api.tf` ("the laudo HTTP API"), `terraform fmt` alignment in `cognito.tf`. The user ran `terraform plan`:
"No changes."
