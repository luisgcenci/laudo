## 1. Batch upload

- [x] 1.1 `schemas.py`, `service.py`, `router.py`: `POST /documents/upload` takes a list, returns a form per file; 400 / 413 / 409 for the whole batch
- [x] 1.2 `Dados.tsx`: several files, "Enviando N de M", one replace confirmation, button disabled with a tooltip while in progress, reload at the end
- [x] 1.3 README: `curl` for the upload form
- [x] 1.4 Local check (emulator for S3, fake for Bedrock): forms for 2 PDFs; 400 for `x.Pdf`; 413; 409 while processing; `bun run build`
- [x] 1.5 `backend/build.sh`, `terraform apply`, page deploy (run by the user)
- [x] 1.6 Check: pick 3 PDFs (one already listed) → one confirmation → "Enviando 1 de 3"… → all listed; button disabled until they're split
