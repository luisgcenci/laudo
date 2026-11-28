## 1. Use the new Knowledge Base

- [x] 1.1 `infra/lambda.tf` uses the KB resource id; remove `kb_id` from `main.tf` and `terraform.tfvars`; `terraform apply`
- [x] 1.2 Point `laudo-eval`'s `bedrock:Retrieve` at the new KB and set `LAUDO_KB_ID=RYB12WQETR` in `.env`
- [x] 1.3 Run the evals and compare with `2026-11-27_024353.csv`; ask one question from the web page
