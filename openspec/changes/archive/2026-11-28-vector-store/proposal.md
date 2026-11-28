## Why

The vectors live in `bedrock-knowledge-base-ga0ads`, a bucket and index the console made with the Knowledge Base.
They aren't in Terraform, and the KB is being rebuilt anyway. The new KB needs a vector index made by Terraform.

## What Changes

- `infra/vectors.tf`: S3 vector bucket `laudo-vectors-<account id>` and index `laudo-docs` (1024 dimensions,
  float32, cosine, to match Titan Text Embeddings v2). `AMAZON_BEDROCK_TEXT` and `AMAZON_BEDROCK_METADATA` are
  non-filterable, as Bedrock needs for chunk text.
- `laudo-kb` gets read and write access to that index only.
- `laudo-infra` gets S3 Vectors permissions on `laudo-vectors-*` (JSON to merge into the inline policy).
- ADR 0008 supersedes 0006: still S3 Vectors, but with our own index in Terraform, not the console default.

## Out of scope

- The new Knowledge Base and data source, the sync, deleting the old vector bucket: later changes.

## Outcome

- `laudo-infra` extended with S3 Vectors permissions on `laudo-vectors-*`.
- `terraform apply` created bucket `laudo-vectors-692221162391`, index `laudo-docs`, and the index access for `laudo-kb`.
- `aws s3vectors get-index` showed float32, 1024, cosine, both Bedrock keys non-filterable.
- ADR 0008 written; 0006 marked superseded by 0008.
