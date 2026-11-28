## Why

There's no way to ask a question outside the eval script. A Lambda that answers one question with citations is the
first backend piece; the API and login come in the next change.

## What Changes

- New Lambda `laudo-ask` (Python 3.13, eu-central-1): takes `{"question": "..."}` and returns
  `{"answer": "...", "citations": [{"file", "page", "excerpt"}]}`, with the same call as `evals/run.py`
  (RetrieveAndGenerate, Haiku 4.5, top-k 10, prompt v1, Portuguese not-found answer).
- Role `laudo-ask`: the same Bedrock permissions as `laudo-eval`, plus writing its own logs.
- Deployed with Terraform from `infra/` (local state, gitignored), using the `laudo-infra` profile.
- `laudo-infra` gets `lambda:InvokeFunction` and the read calls Terraform needs.
- ADR 0007: deploy with Terraform.
- Out of scope: API Gateway, Cognito, sharing code with `evals/run.py`, remote Terraform state, CI.

## Outcome

- `terraform apply` created `laudo-ask` after fixing a typo in the model ARN in `terraform.tfvars`.
- `aws lambda invoke` answered the fissure question (0,6 mm) citing `Unidade 2.pdf` p. 4 and 5, and returned the
  not-found answer with no citations for a question outside the files.
- The eval set expects p. 7 for that answer; Bedrock's page metadata differs from the printed page numbers.
