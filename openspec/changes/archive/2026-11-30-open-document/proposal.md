## Why

"List and open for now." The "Dados" page shows the files, but clicking one does nothing. Dad should be able to open
a file to read it, for example to check a page an answer cited.

## What Changes

- `app/documents/service.py`: `document_url(name)` returns `{"url": ...}`, a presigned S3 `GetObject` link for that
  file that works for 5 minutes. `router.py`: `GET /documents/{name}` calls it.
- `infra/lambda.tf`: the `laudo-api` role may also `s3:GetObject` on the objects in the documents bucket. The bucket
  stays private; only someone holding a fresh link can download.
- `Dados.tsx`: clicking a file calls `GET /documents/<name>` with the ID token and shows the returned link in an
  `iframe` inside a large Mantine `Modal`, titled with the file name. The browser's own PDF viewer does the rendering
  (zoom, pages, search). Closing the modal goes back to the files. Tiles show the hand cursor.

## Out of scope

- A custom PDF viewer (e.g. pdf.js), jumping to a cited page, opening a file from a chat citation.
- Viewing non-PDF files: the browser downloads them instead. iOS Safari may show only the first page in an iframe.
- Files inside folders in the bucket (all keys are at the top level today).
