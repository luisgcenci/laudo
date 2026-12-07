## 1. List

- [x] 1.1 `infra/dynamodb.tf`: GSI `by-user` (`user` + `updated_at`); `infra/lambda.tf`: UpdateItem on the table, Query on `index/*`
- [x] 1.2 Merge UpdateItem on the table and Query on `table/laudo-conversations/index/*` into the `laudo-eval` inline policy (run by the user)
- [x] 1.3 `conversations/`: `updated_at` on META (`put_meta`, `touch`, called by `save_turn`); `list_conversations` (repository, service), `router.py` with `GET /conversations`; `main.py`
- [x] 1.4 ADR 0021, 0018 `superseded by 0021`, `docs/adr/README.md` list + Current setup; README: `curl` for `/conversations`
- [x] 1.5 `terraform apply` (run by the user); local check: `GET /conversations` lists conversations by last message (a follow-up moves an older one to the top)
- [x] 1.6 `backend/build.sh`, `terraform apply` (run by the user later)
