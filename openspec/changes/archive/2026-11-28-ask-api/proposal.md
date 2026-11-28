## Why

The ask Lambda can only be called with AWS credentials. An HTTPS endpoint behind the Cognito login lets a logged-in
user ask a question, which the web app will need.

## What Changes

- HTTP API `laudo` (API Gateway, eu-central-1) in a new `infra/api.tf`, with one route `POST /ask` that invokes
  `laudo-ask`, on the `$default` stage.
- JWT authorizer on the route: only requests with a valid ID token from the `laudo` pool's `laudo-web` client get
  through; anything else gets 401 before the Lambda runs.
- `backend/ask.py` reads the question from the request body (`{"question": "..."}` as a JSON string), because
  API Gateway wraps the request instead of passing it as-is. `aws lambda invoke` with the bare JSON stops working.
- `laudo-infra` gets API Gateway permissions and `lambda:AddPermission`/`RemovePermission`.
- Output: the API URL.
- Out of scope: CORS and the web app, custom domain, rate limits.

## Outcome

- `terraform apply` created the `laudo` HTTP API with `POST /ask` behind the Cognito JWT authorizer.
- `curl` with the ID token returned the answer with citations; without a token it returned 401.
