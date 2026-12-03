## 1. Table

- [x] 1.0 Merge DynamoDB permissions on `table/laudo-*` into the `laudo-infra` inline policy (run by the user)
- [x] 1.1 `infra/dynamodb.tf`: `aws_dynamodb_table` `laudo-conversations`, `PAY_PER_REQUEST`, `PK`/`SK` strings
- [x] 1.2 `infra/lambda.tf`: `dynamodb:PutItem`, `dynamodb:Query` on the table
- [x] 1.3 ADR 0018 + `docs/adr/README.md` list and Current setup row
- [x] 1.4 `terraform plan` shows 1 table added and the role policy changed; `terraform apply` (run by the user)
