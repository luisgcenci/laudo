## Why

The new Knowledge Base `laudo` is indexed, but the Lambda and the evals still ask the old console one
(`ZFC5WWRWNF`, typed into `terraform.tfvars` and `.env`). They need to use the new one, and the evals need to show
the answers are still as good.

## What Changes

- `infra/lambda.tf` takes the KB id from `aws_bedrockagent_knowledge_base.laudo.id`; the `kb_id` variable is
  removed from `main.tf` and `terraform.tfvars`.
- `laudo-eval` gets `bedrock:Retrieve` on the new KB instead of the old one (JSON to paste); `.env` gets
  `LAUDO_KB_ID=RYB12WQETR`.
- One eval run, compared question by question with the last run (`evals/results/2026-11-27_024353.csv`).

## Out of scope

- Deleting the old KB and its resources: next change.
- Fixing retrieval if the evals get worse: a separate change, decided after seeing the results.

## Outcome

- `terraform apply` changed the Lambda's `LAUDO_KB_ID` and role policy to KB `RYB12WQETR`; `kb_id` variable removed.
- `laudo-eval` `bedrock:Retrieve` moved to the new KB; `.env` set to `RYB12WQETR`.
- Eval run `2026-11-29_004220.csv` vs `2026-11-27_024353.csv`: all 6 answers the same, none worse. #5 now also cites
  the expected Unidade 3 p.2. The trap question still answers "Não encontrado nos seus arquivos."
- A question from the web page answered with citations.
