## Why

"I come from conventional backend/REST stuff.. so usually for this i would backend/ and then in backend i would have
routes [...] then documents.py i'd have a services folder [...] But now these pieces are all over the place."
Today every endpoint is its own Lambda plus about five Terraform resources (route, integration, permission, role, ...),
so routing lives in `infra/` and the code in `backend/`. There is also no way to run the backend on the laptop.
Running one FastAPI app inside one Lambda puts routes and services back in `backend/` like a normal backend, makes a
new endpoint a Python change instead of new infra, and lets the same app run locally with `uvicorn`.

## What Changes

- `backend/` becomes a small uv project (`pyproject.toml`, `uv.lock`) with a FastAPI app:
  - `app/main.py`: creates the app, includes each feature's router, and `handler = Mangum(app)` for Lambda.
  - One folder per feature. `app/ask/router.py`: `POST /ask`, takes `{"question": "..."}` and returns what the
    service returns. `app/ask/service.py`: today's Bedrock call from `ask.py`, unchanged (prompt v1, 10 chunks,
    citations, not-found).
  - `backend/ask.py` is deleted.
- Dependencies: `fastapi` and `mangum` go into the Lambda. `boto3` (already in the Lambda runtime) and `uvicorn`
  are dev-only, for running locally.
- Packaging: `backend/build.sh` installs the locked dependencies for Linux / Python 3.13 into `backend/build/lambda/`
  and copies `app/` next to them. Terraform zips that folder. Run it before `terraform apply`.
- Infra:
  - Lambda `laudo-ask` is replaced by `laudo-api` (handler `app.main.handler`), since it will serve every route.
    Same Bedrock permissions, its own log group.
  - `POST /ask` route becomes one catch-all `POST /{proxy+}` with the same Cognito JWT authorizer
    (not `ANY`, which would send the browser's CORS preflight to the authorizer). A later `GET` endpoint adds `GET /{proxy+}`. CORS, the authorizer,
    the stage and the `ask_url` output stay as they are, so the web app doesn't change.
- New ADR 0011 (one FastAPI Lambda vs one Lambda per endpoint vs a container), and the **Current setup** Compute row.
- README "Local development setup" and AGENTS.md "Local setup": run the backend with `uvicorn`, build before deploy.

Visible differences: a request without `question` now gets 422 with a validation message instead of a 500, and an
unknown path with a valid token gets 404 from the app. The first request after idle is a bit slower (bigger package).

## Out of scope

- `GET /documents`. The paused `list-documents-api` change gets rewritten on top of this one: an `app/documents/` folder with
  its router and service, `s3:ListBucket` on the shared role, CORS allows `GET`. No new Lambda or route in Terraform.
- Pointing the local web app at the local backend (a Vite proxy would do it). The page keeps calling the deployed API.
- Login when running locally: Cognito is checked by API Gateway, so the local backend has no auth.
- Tests, a shared module with `evals/run.py`, a Lambda layer or container image.
