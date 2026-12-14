## Why

"If dad drops 20 pdfs, i'd expect the index sync to happen after those 20 files are uploaded and splitted". Today
"Enviar PDF" takes one file at a time, and nothing stops a new upload while earlier files are still being split or
indexed. This change makes an upload a batch and blocks new batches while work is in progress; the automatic sync
after the batch is the next change (`auto-sync`).

## What Changes

- `POST /documents/upload` takes `{"files": [{"name", "size"}, ...]}` and returns `{"forms": [{"name", "url",
  "fields"}, ...]}`, one presigned POST per file (same 5 minutes, Content-Type and exact size as today). All or
  nothing, checked before any form is made:
  - 400 if any name doesn't end in exactly `.pdf` or `.PDF` (the only suffixes that fire the split; `.Pdf` would sit
    there unsplit) or holds `/`;
  - 413 if the whole batch doesn't fit in `max_bytes - used_bytes`;
  - 409 while anything is in progress: a file `processing` or an ingestion job running (same checks as
    `GET /documents`, so the route also gets the `bedrock-agent` client).
- `schemas.py`: `UploadRequest` becomes a list of `{name, size}`.
- `Dados.tsx`:
  - "Enviar PDFs": the picker takes several files; they go up one after the other, the button shows "Enviando 3 de 20";
  - names already listed: one "Substituir arquivos?" confirmation listing them; "Cancelar" sends nothing,
    "Substituir" sends the whole batch;
  - 400 / 413 / 409 show one message and nothing is sent;
  - the button is disabled while a file is processing or a job runs, with a tooltip "Aguarde o processamento terminar";
  - the list reloads once, after the last file.
- README: the `curl` for the upload form.

## Out of scope

- The automatic sync after the batch, removing "Sincronizar com IA" and the filter (next change, `auto-sync`).
- Uploading in parallel, drag and drop, choosing per file whether to replace, a file that fails mid-batch on S3
  (shows the error; the files already sent stay).

## Outcome

Emulator run with a fake Bedrock: forms for `A.pdf` and `B.PDF`; 400 for `x.Pdf`, `pages/x.pdf` and `n.docx`; 413 for
11 GB; 409 while a file was processing and while a job ran; 200 once settled. `upload_forms` reuses `list_documents`
for the checks, so `used_bytes()` went away. Planned as the first of two changes; `auto-sync` comes next. The user
deployed and tested it.
