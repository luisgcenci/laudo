# 0008. Use our own S3 Vectors index, defined in Terraform

- Date: 2026-11-28
- Status: accepted

## Context

ADR 0006 chose S3 Vectors with the default index Bedrock created from the console. The KB is being rebuilt in
Terraform, and a console-made index can't be reviewed or recreated from the repo.

## Options considered

- Keep the console default index: no work, but outside Terraform with a generated name
- Own index `laudo-docs` in Terraform: same S3 Vectors cost, settings visible in `infra/vectors.tf`

## Decision

Use S3 Vectors with index `laudo-docs` in bucket `laudo-vectors-<account id>`, defined in Terraform: 1024 dimensions,
float32, cosine (Titan Text Embeddings v2), `AMAZON_BEDROCK_TEXT` and `AMAZON_BEDROCK_METADATA` non-filterable.

## Evidence

`aws s3vectors get-index` on 2026-11-28 showed these settings. Cost is unchanged: S3 Vectors bills storage and queries only.
