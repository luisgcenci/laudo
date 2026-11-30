# 0011. Serve the API from one FastAPI Lambda

- Date: 2026-11-30
- Status: accepted

## Context

One Lambda per endpoint put the routing in Terraform (route, integration, permission, role per endpoint), apart from the code, and the backend couldn't run locally.

## Options considered

- One Lambda per endpoint: least-privilege role per endpoint, but each endpoint is new infra and routing lives in `infra/`
- One Lambda running a FastAPI app via Mangum, behind `POST /{proxy+}` (one catch-all route per HTTP method, not `ANY`, so CORS preflights skip the authorizer): routes in Python, runs locally with `uvicorn`; one shared role, 11 MB package, a slower cold start
- FastAPI in a container (App Runner / ECS): most conventional, but pays when idle and is more infra to run

## Decision

One Lambda, `laudo-api`, running the FastAPI app in `backend/app/` (one folder per feature). API Gateway keeps login (Cognito JWT) and CORS. `backend/build.sh` packages it.

## Evidence

Judgement call. Pay-per-request stays near zero at this traffic; an always-on container costs roughly €10–30 a month. Deployed `POST /ask` returned the same answer and citations as before, and 401 without a token.
