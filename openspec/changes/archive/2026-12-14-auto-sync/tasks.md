## 1. Auto sync

- [x] 1.1 `service.py`: `sync_if_ready`, `POST /documents/sync` writes `flags/sync-wanted` first; `syncing` true while the flag exists
- [x] 1.2 `split.py`: `sync_if_ready` after the marker
- [x] 1.3 `infra/lambda_split.tf`: env vars, list the bucket, delete `flags/*`, start + list ingestion jobs; `infra/lambda_api.tf`: put + delete `flags/*`
- [x] 1.4 `Dados.tsx`: sync after the batch; remove the sync button, filter, labels and header "Atualizar"; one banner with "Atualizar"
- [x] 1.5 ADR 0024 (supersedes 0023), `docs/adr/README.md`; README
- [x] 1.6 Local check (emulator for S3, fake for Bedrock): batch of 2, flag set while one is splitting, job starts on the last split, flag gone; two splits at once start one job; `bun run build`
- [x] 1.7 `backend/build.sh`, `terraform apply`, page deploy (run by the user)
- [x] 1.8 Check: upload 3 PDFs → "Processando 3 arquivos…" → "Indexando…" → no banner, without clicking sync; the chat finds them
