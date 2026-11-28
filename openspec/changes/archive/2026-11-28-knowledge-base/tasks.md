## 1. Knowledge Base in Terraform

- [x] 1.1 Merge Bedrock Knowledge Base permissions and `iam:PassRole` on `laudo-kb` into the `laudo-infra` inline policy
- [x] 1.2 `infra/kb.tf`: Knowledge Base and data source, then `terraform apply`
- [x] 1.3 Run one ingestion job, then a `retrieve` returns chunks from `laudo-docs-<account id>`
