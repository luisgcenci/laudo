## 1. Delete

- [x] 1.1 `infra/api.tf`: `DELETE /{proxy+}` route, `DELETE` in CORS; `infra/lambda.tf`: `dynamodb:GetItem`, `dynamodb:BatchWriteItem`
- [x] 1.2 Merge `dynamodb:GetItem`, `dynamodb:BatchWriteItem` on the table into the `laudo-eval` inline policy (run by the user)
- [x] 1.3 `conversations/`: `get_meta` and `delete_conversation` (repository), `delete_conversation` (service, ownership check on META), `DELETE /conversations/{id}`
- [x] 1.4 README: `curl -X DELETE`
- [x] 1.5 Local check: delete own conversation → 204, then GET → 404 and gone from the list; another `sub` → 404 and nothing deleted (emulator run; the user tests end to end with the menu)
- [x] 1.6 `backend/build.sh`, `terraform apply` (run by the user)
