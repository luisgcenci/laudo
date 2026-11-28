## Why

The Knowledge Base runs as `AmazonBedrockExecutionRoleForKnowledgeBase_s3`, a role the console made, with three
console-made policies that point at the old bucket. It isn't in Terraform and can't read `laudo-docs-*`. A new role
made by Terraform, like the new bucket, fixes both.

## What Changes

- `infra/kb.tf`: role `laudo-kb` that only Bedrock in this account can assume, with an inline policy:
  `bedrock:InvokeModel` on Titan Text Embeddings v2, and `s3:ListBucket` + `s3:GetObject` on `laudo-docs-<account id>`.
- No `laudo-infra` change: it can already manage `laudo-*` roles and their inline policies.

## Out of scope

- S3 Vectors permissions: added with the vectors change, once the new index exists.
- Switching the Knowledge Base to this role, and deleting the old role: later changes.

## Outcome

- `terraform apply` created role `laudo-kb` and its inline policy.
- `simulate-principal-policy` for `s3:GetObject`: `allowed` on `laudo-docs-692221162391`, `implicitDeny` on the old bucket.
  (Keys with spaces made the simulator ignore the resource ARNs; a key without spaces worked.)
