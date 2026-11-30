## Why

"Imagine someone is getting onboarded on this project. I want them to know exactly how to set up their local
environment, what the stuff they need to run etc. It will serve as a reminder for me as well. And if we notice gaps
in the agents notes for this we should fix/add as well."

Today the README only explains the evals, and that part is stale: it says profile `laudo`, the code uses `laudo-eval`.
Everything else (Terraform, frontend, env files, deploys) lives in `commands.txt` and archived proposals.

## What Changes

- `README.md`: replace "Run the evals" with **Local development setup**, covering only what the repo uses:
  1. Tools, with versions known to work: AWS CLI 2.42.4 (2.4 is too old for SSO), uv 0.13.10 (Python 3.13, same as
     the Lambda), Bun 1.4.0, Terraform 1.17.2, OpenSpec 2.2.0 (telemetry off).
  2. AWS access: SSO profiles `laudo-eval` (Bedrock only, for evals) and `laudo-infra` (Terraform and deploys) in
     eu-central-1. Ask the account owner for a user with both permission sets, `aws configure sso`, `aws sso login`,
     check with `aws sts get-caller-identity`.
  3. Infra: `infra/terraform.tfvars` with `model_arn`, `terraform init/plan/apply`, and which `terraform output`
     values feed the env files. State is local, so only the person holding it runs `apply`.
  4. Env files: `.env` in the repo root (`LAUDO_KB_ID`, `LAUDO_MODEL_ARN`) and `frontend/.env.local`
     (`VITE_ASK_URL`, `VITE_USER_POOL_ID`, `VITE_CLIENT_ID`).
  5. A login user: created by hand in the Cognito console (no sign-up).
  6. Run: frontend (`bun install`, `bun run dev` on port 5173, the only local origin CORS allows), evals, and
     `POST /ask` from the CLI. The backend has no local server: `backend/ask.py` runs as the Lambda and ships with
     `terraform apply`.
  7. Deploy the page (`bun run build`, `aws s3 sync`) and add documents (upload to `laudo-docs-<account id>`,
     start an ingestion job).
  8. Checks before a change is done: `bun run build` (type-check), `terraform plan`, `openspec validate --all`, and an
     eval run when retrieval, prompt or model change. There is no test suite yet.
- `README.md` path table: add `backend/`, `frontend/`, `infra/`.
- `AGENTS.md`: a short **Local setup** section: point to the README, which profile does what, the checks above, and
  never commit `.env`, `frontend/.env.local`, `terraform.tfvars`, state or `evals/results/`.
- `commands.txt` and `Untitled`: their commands move into the README, then both files are deleted.
- Spec delta `eval-runner`: the runner uses the `laudo-eval` profile, not `laudo` (the code already does).

## Out of scope

- Remote Terraform state, `.env.example` files, a test suite, CI.
- Creating a fresh AWS account setup (IAM Identity Center, the permission-set policies aren't in the repo).
- `infra/out.json` is tracked and holds excerpts from Dad's PDFs: flagged, handled in its own change.

## Outcome

- README "Local development setup" written; every name, path, output, env var and port checked against the code.
  The commands themselves were not run from a fresh machine.
- AGENTS.md has a "Local setup" section. `commands.txt` and `Untitled` deleted.
