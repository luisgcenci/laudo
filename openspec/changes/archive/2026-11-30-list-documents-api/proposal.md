## Why

"I think what I would really love now is a data item in the navbar that when you click it shows all the data from the
s3 bucket." Today the only way to see which files the assistant answers from is the AWS console. The web page needs an
endpoint that lists them before it can show them. This change is that endpoint; the Data page is the next change.

## What Changes

- New feature folder `backend/app/documents/`:
  - `service.py`: one `list_objects_v2` call on the bucket named in `LAUDO_DOCS_BUCKET`, returning
    `{"documents": [{"name": ...}]}`, where `name` is the object key. The page shows each file as an icon with its
    name, so nothing else is needed.
  - `router.py`: `GET /documents` calling the service. `app/main.py` includes it next to the ask router.
- `infra/lambda.tf`: the `laudo-api` role may `s3:ListBucket` on the documents bucket (list only, not read the files),
  and the Lambda gets `LAUDO_DOCS_BUCKET`.
- `infra/api.tf`: a `GET /{proxy+}` route with the same Cognito authorizer, `GET` added to CORS, and a
  `documents_url` output.
- `README.md`: `LAUDO_DOCS_BUCKET` in the local `.env` list, so `uvicorn app.main:app` works too.

## Out of scope

- The "Dados" page in the web app, a grid of file icons, with "Home" (the chat, at the top) and "Dados" in the navbar (next change:
  `web-data-page`).
- Opening a file (the change after: `open-document`, which needs `s3:GetObject` and a presigned URL).
- Uploading or deleting files.
- More than 1000 files (one `list_objects_v2` call returns at most 1000; the bucket has about 10).
