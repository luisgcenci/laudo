## Why

Dad's PDFs are in `amzn-s3-bucket-692221162391-eu-central-1-an`, a bucket made by hand with a console-generated
name. It isn't in Terraform and the name doesn't say what it is. A new bucket made by Terraform, named like the
rest of the project, fixes both.

## What Changes

- `infra/documents.tf`: a private bucket `laudo-docs-<account id>` (new buckets block public access by default,
  like `laudo-web`).
- `laudo-infra` gets the same S3 permissions on `laudo-docs-*` that it has on `laudo-web-*`.
- The PDFs are copied over with `aws s3 sync`. The old bucket stays as it is.

## Out of scope

- Pointing the Knowledge Base at the new bucket, re-indexing, deleting the old bucket: later changes.

## Outcome

- `laudo-infra` extended with the `laudo-docs-692221162391` bucket; `terraform apply` created it.
- `aws s3 sync` copied Unidade 1-3.pdf; both buckets list the same files and sizes.
- An unauthenticated request for `Unidade 1.pdf` got 403.
