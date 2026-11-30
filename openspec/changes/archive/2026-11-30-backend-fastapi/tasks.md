Stop after each group for review.

## 1. FastAPI app, running locally

- [x] 1.1 `backend/pyproject.toml` + `uv.lock`: `fastapi`, `mangum`; dev group `boto3`, `uvicorn`
- [x] 1.2 `app/ask/service.py` (moved from `ask.py`), `app/ask/router.py`, `app/main.py`; delete `backend/ask.py`
- [x] 1.3 `uvicorn` locally; `curl -X POST localhost:8000/ask` returns an answer with citations, and the not-found answer

## 2. Package and deploy

- [x] 2.1 `backend/build.sh`: locked deps for Linux / Python 3.13 into `backend/build/lambda/`, plus `app/`
- [x] 2.2 `infra/lambda.tf`: `laudo-api` Lambda zipping `backend/build/lambda/`, role and log group renamed
- [x] 2.3 `infra/api.tf`: `POST /{proxy+}` with the JWT authorizer, permission for any route
  (first `ANY /{proxy+}`: the page's CORS preflight hit the authorizer and failed)
- [x] 2.4 `terraform apply`; `curl <ask_url>` with and without the ID token (200 / 401); ask from the web page
  (curl 200 and 401 confirmed; the page failed on CORS with `ANY` and works with `POST`)

## 3. Docs

- [x] 3.1 ADR 0011, `docs/adr/README.md` list and Current setup
- [x] 3.2 README "Local development setup" and AGENTS.md "Local setup"
- [x] 3.3 `openspec validate --all`
