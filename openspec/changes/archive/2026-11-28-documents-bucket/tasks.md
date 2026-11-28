## 1. New documents bucket

- [x] 1.1 Add `laudo-docs-*` to the S3 statement of the `laudo-infra` inline policy
- [x] 1.2 `infra/documents.tf`: private bucket `laudo-docs-<account id>`, then `terraform apply`
- [x] 1.3 `aws s3 sync` the old bucket into the new one and check both list the same files
