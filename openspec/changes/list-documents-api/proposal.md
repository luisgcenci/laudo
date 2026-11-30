## Why

"I think what I would really love now is a data item in the navbar that when you click it shows all the data from the
s3 bucket." Today the only way to see which files the assistant answers from is the AWS console. The web page needs an
endpoint that lists them before it can show them. This change is that endpoint; the Data page is the next change.

## What Changes

- New `backend/documents.py`: Lambda `laudo-documents` that lists the documents bucket with one `list_objects_v2` call
  and returns `{"documents": [{"name", "size", "modified"}]}`. `name` is the object key, `size` is in bytes,
  `modified` is the ISO date of the last upload.
- New `infra/documents_api.tf`: the Lambda, its role (only `s3:ListBucket` on the documents bucket and its own logs),
  `GET /documents` on the `laudo` API with the same Cognito authorizer as `/ask`, and output `documents_url`.
- `infra/api.tf`: CORS also allows `GET`.

## Out of scope

- The Data page in the web app (next change: `web-data-page`).
- Opening, downloading, uploading or deleting files.
- More than 1000 files (one `list_objects_v2` call returns at most 1000; the bucket has about 10).
