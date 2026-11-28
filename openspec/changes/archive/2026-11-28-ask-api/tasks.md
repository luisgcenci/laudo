## 1. Ask API

- [x] 1.1 Extend `laudo-infra` with API Gateway and Lambda permission rights
- [x] 1.2 `backend/ask.py` reads the question from the request body
- [x] 1.3 `infra/api.tf`: HTTP API, JWT authorizer, `POST /ask` route, Lambda permission
- [x] 1.4 `terraform apply`, then `curl` with and without the ID token
