## 1. List documents endpoint

- [x] 1.1 `app/documents/service.py` and `router.py` (`GET /documents`), included in `app/main.py`; works locally with `uvicorn`
- [x] 1.2 `infra/lambda.tf`: `s3:ListBucket` on the documents bucket and `LAUDO_DOCS_BUCKET`; `infra/api.tf`: `GET /{proxy+}` route with the authorizer, `GET` in CORS, `documents_url` output; README `.env` line
- [x] 1.3 `build.sh` + `terraform apply`; `curl <documents_url> -H "Authorization: <IdToken>"` lists the files, and without a token returns 401
