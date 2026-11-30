## 1. List documents endpoint

- [ ] 1.1 `backend/documents.py` returns name, size and modified date for each object in the bucket
- [ ] 1.2 `infra/documents_api.tf`: `laudo-documents` Lambda, list-only role, `GET /documents` with the Cognito authorizer, `documents_url` output; CORS allows `GET`
- [ ] 1.3 `terraform apply`; `curl <documents_url> -H "Authorization: <IdToken>"` lists the files, and without a token returns 401
