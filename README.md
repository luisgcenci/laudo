# laudo

An AI document assistant for a civil engineer working as a *perito*. It answers
questions in Portuguese **only from his own files**, cites every claim (file +
page), and says **"Não encontrado nos seus arquivos."** when the answer isn't there.
The goal isn't "100% confident", it's "100% checkable".

Built feature by feature with [OpenSpec](https://github.com/Fission-AI/OpenSpec): each change is proposed and approved before any code, and [openspec/specs/](openspec/specs/) describes how the system behaves now.
Decisions so far are in [docs/adr/](docs/adr/README.md).

| path | what |
|---|---|
| `openspec/` | living specs (`specs/`) and changes, active and archived (`changes/`) |
| `docs/adr/` | architecture decisions + current setup |
| `backend/` | the API: a FastAPI app in `app/` (one folder per feature: router, service, repository, schemas; ADR 0019) that runs in the `laudo-api` Lambda; `build.sh` packages it; `scripts/` holds scripts run by hand (not in the Lambda) |
| `frontend/` | the web app (React + Vite + Mantine, TypeScript, Bun) |
| `infra/` | Terraform for everything in AWS |
| `evals/` | eval questions, `run.py`, and the first manual baseline (Haiku 4.5 vs Nova Pro) |
| `AGENTS.md` | how we work (`CLAUDE.md` imports it) |

## Local development setup

Everything runs in one AWS account, region `eu-central-1`. The backend is one FastAPI app that runs as the `laudo-api`
Lambda and, while developing, on your laptop with `uvicorn`. Your laptop runs the frontend, the evals, Terraform and the deploys.

### 1. Tools

Versions known to work:

| tool | version | for |
|---|---|---|
| [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) v2 | 2.42.4 | SSO login, deploys (2.4 is too old for SSO) |
| [uv](https://docs.astral.sh/uv/) | 0.13.10 | the evals and the backend (Python 3.13, same as the Lambda) |
| [Bun](https://bun.sh) | 1.4.0 | the frontend |
| [Terraform](https://developer.hashicorp.com/terraform/install) | 1.17.2 | the infra |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | 2.2.0 | specs and changes (`npm install -g @fission-ai/openspec`, needs Node) |

Then turn off OpenSpec telemetry once:

```bash
openspec config set telemetry.enabled false
```

### 2. AWS access

Login is SSO through IAM Identity Center, so no access keys sit on disk. Ask the account owner for a user with
both permission sets:

| profile | can | used by |
|---|---|---|
| `laudo-eval` | Bedrock (retrieve and generate on the Knowledge Base), the conversations table, `s3:ListBucket` on the documents bucket (for `GET /documents`) and `s3:PutObject` on its objects (for upload forms) | `evals/run.py`, the backend locally |
| `laudo-infra` | the resources in `infra/` | Terraform, deploys, uploads |

Create each profile with `aws configure sso` (SSO region and default region `eu-central-1`, profile names exactly
as above), then log in and check:

```bash
aws sso login --profile laudo-eval
aws sso login --profile laudo-infra
aws sts get-caller-identity --profile laudo-infra
```

Logins expire; run `aws sso login` again when a command says the token is expired.

### 3. Infra (Terraform)

State is local (`infra/terraform.tfstate`, gitignored), so **only the person holding the state runs `apply`**.
Everyone else uses the outputs they're given.

Create `infra/terraform.tfvars` (gitignored) with the Haiku 4.5 EU inference profile ARN (Bedrock console,
Cross-region inference):

```hcl
model_arn = "arn:aws:bedrock:eu-central-1:<account id>:inference-profile/<haiku 4.5 eu profile id>"
```

Then, from `infra/`:

```bash
terraform init
terraform plan
terraform apply
terraform output   # kb_id, data_source_id, ask_url, documents_url, conversations_url, user_pool_id, web_client_id, web_url
```

The provider already uses the `laudo-infra` profile. `apply` also zips `backend/build/lambda/` and ships it as the
`laudo-api` Lambda. That folder comes from `backend/build.sh`, so run it first (also before the first `plan`):

```bash
../backend/build.sh
```

So a backend change is deployed with `backend/build.sh`, then `terraform apply`.

### 4. Env files (both gitignored)

`backend/.env.local`, for the backend and the evals:

```
LAUDO_KB_ID=<terraform output kb_id>
LAUDO_DATA_SOURCE_ID=<terraform output data_source_id>
LAUDO_MODEL_ARN=<same ARN as model_arn>
LAUDO_DOCS_BUCKET=laudo-docs-<account id>
```

`frontend/.env.local`, for the web app:

```
VITE_ASK_URL=<terraform output ask_url>
VITE_DOCUMENTS_URL=<terraform output documents_url>
VITE_CONVERSATIONS_URL=<terraform output conversations_url>
VITE_USER_POOL_ID=<terraform output user_pool_id>
VITE_CLIENT_ID=<terraform output web_client_id>
```

### 5. A user to log in with

There is no sign-up. Create the user in the Cognito console (user pool `laudo`, email as username). The page
doesn't handle the first-login password change, so make the password permanent:

```bash
aws cognito-idp admin-set-user-password --user-pool-id <user_pool_id> \
  --username <email> --password '<password>' --permanent --profile laudo-infra
```

### 6. Run it

**Frontend**, from `frontend/`:

```bash
bun install
bun run dev
```

Open http://localhost:5173. The port is fixed because it's the only local origin the API's CORS allows.

**Backend locally** (optional, a quick dev loop), from `backend/`:

```bash
aws sso login --profile laudo-eval
AWS_PROFILE=laudo-eval uv run --env-file .env.local uvicorn app.main:app --reload
```

Try it at http://localhost:8000/docs, or from another terminal:

```bash
# /ask saves each turn under the user in the token. Locally nothing checks the token, so a made-up one with only
# a "sub" works (header.payload.signature, payload in base64).
TOKEN="x.$(printf '{"sub":"local-test"}' | base64).x"
curl -X POST localhost:8000/ask -H "content-type: application/json" -H "Authorization: $TOKEN" \
  -d '{"question": "Qual a abertura máxima de fissura admitida?"}'
# A follow-up: the conversation_id the first answer returned; the backend reads the earlier turns from the table
curl -X POST localhost:8000/ask -H "content-type: application/json" -H "Authorization: $TOKEN" \
  -d '{"question": "e qual norma vale para concreto?", "conversation_id": "<id>"}'
# Your conversations, latest message first
curl localhost:8000/conversations -H "Authorization: $TOKEN"
# One of them, with its turns and citations (404 if it isn't yours)
curl localhost:8000/conversations/<id> -H "Authorization: $TOKEN"
# Delete it for good (204; 404 if it isn't yours)
curl -X DELETE localhost:8000/conversations/<id> -H "Authorization: $TOKEN"
# The files with their status (processing, pending, ready), used_bytes (whole bucket, pages/ included),
# max_bytes (the 10 GB cap) and syncing (an ingestion job is running or waits for the last split)
curl localhost:8000/documents -H "Authorization: $TOKEN"
# Ask to index once nothing is being split (202): writes flags/sync-wanted; the job starts now or after the last split
curl -X POST localhost:8000/documents/sync -H "Authorization: $TOKEN"
# Forms for a batch of PDFs, here a batch of one (400 if not .pdf/.PDF, 413 if it doesn't fit, 409 while a file is
# still split or a job runs), then the upload with its form (S3 answers 204).
# jq turns the form's fields into -F options; file must be last.
FORM=$(curl -s -X POST localhost:8000/documents/upload -H "Authorization: $TOKEN" -H "content-type: application/json" \
  -d "{\"files\": [{\"name\": \"Teste.pdf\", \"size\": $(wc -c < Teste.pdf)}]}" | jq '.forms[0]')
curl -i "$(echo $FORM | jq -r .url)" $(echo $FORM | jq -r '.fields | to_entries[] | "-F \(.key)=\(.value)"') -F file=@Teste.pdf
```

There's no login locally: Cognito is checked by API Gateway, which isn't in front of it. The web app still calls the
deployed API (`VITE_ASK_URL`).

**Evals**, from the repo root:

```bash
aws sso login --profile laudo-eval
uv run --env-file backend/.env.local --with boto3 python evals/run.py
```

To ask only some rows, add `--ids 1,16` (a follow-up's earlier row is added automatically).

It writes `evals/results/<date_time>.csv` (one row per question, with citations; gitignored because it quotes the
documents) to compare against `evals/baselines/`.

**The API from the terminal**, to try `POST /ask` without the page:

```bash
TOKEN=$(aws cognito-idp initiate-auth --region eu-central-1 --auth-flow USER_PASSWORD_AUTH \
  --client-id <web_client_id> --auth-parameters USERNAME=<email>,PASSWORD='<password>' \
  --query AuthenticationResult.IdToken --output text)
curl -X POST <ask_url> -H "Authorization: $TOKEN" -H "content-type: application/json" \
  -d '{"question": "Qual a abertura máxima de fissura admitida?"}'
# A follow-up: the conversation_id the first answer returned
curl -X POST <ask_url> -H "Authorization: $TOKEN" -H "content-type: application/json" \
  -d '{"question": "e qual norma vale para concreto?", "conversation_id": "<id>"}'
```

### 7. Deploy

**The page**, from `frontend/` (the build reads `.env.local`):

```bash
bun run build
aws s3 sync dist s3://laudo-web-<account id> --profile laudo-infra
```

`terraform output web_url` is the address. No cache invalidation needed: `index.html` isn't cached.

**New documents**: upload them from Dados (or with `aws s3 cp`). The `laudo-split` Lambda splits each one into one
text file per page under `pages/` within a minute (its logs: `aws logs tail /aws/lambda/laudo-split --profile
laudo-infra`) and writes `split-done/<file>.done` when it's finished. Dados asks for the sync after each batch and the last
split starts it, so there's nothing to click. A file copied with `aws s3 cp` isn't part of a batch: index it from
the terminal (from `infra/`):

```bash
aws s3 cp "<file>.pdf" s3://laudo-docs-<account id>/ --profile laudo-infra
aws bedrock-agent start-ingestion-job --profile laudo-infra \
  --knowledge-base-id $(terraform output -raw kb_id) \
  --data-source-id $(terraform output -raw data_source_id)
```

To split every file again (e.g. after changing the handler), copy the originals onto themselves, which fires the
upload event for each:

```bash
aws s3 cp s3://laudo-docs-<account id>/ s3://laudo-docs-<account id>/ --recursive --exclude "*" \
  --include "*.pdf" --include "*.PDF" --exclude "pages/*" --metadata-directive REPLACE \
  --content-type application/pdf --profile laudo-infra
```

### 8. Checks before a change is done

There's no test suite yet. Run what the change touches:

- `bun run build` in `frontend/` (type-checks, then builds)
- `backend/build.sh`, then `terraform plan` in `infra/` (shows exactly what `apply` would change)
- the backend locally (`uvicorn`, then `curl` or `/docs`) when `backend/` changes
- `openspec validate --all`
- the evals, when retrieval, the prompt or the model changes
