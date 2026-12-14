## 1. Status and sync

- [x] 1.0 `documents/split.py`: `split-done/<file>.done` after the last page; `infra/lambda_split.tf`: `s3:PutObject` on `split-done/*`
- [x] 1.1 `infra/lambda_api.tf`: `LAUDO_DATA_SOURCE_ID`, `bedrock:StartIngestionJob` + `bedrock:ListIngestionJobs` on the KB
- [x] 1.2 Add the same two actions to the `laudo-eval` permission set; `LAUDO_DATA_SOURCE_ID` in `backend/.env.local` (run by the user)
- [x] 1.3 `documents/`: status per file and `syncing` in `list_documents`, `start_sync` with `SyncRunning`, `POST /documents/sync`, `bedrock_agent` client; `main.py` 409
- [x] 1.4 `Dados.tsx`: status filter with counts, label on files not ready, "Atualizar" button, "Sincronizar com IA" button with a tooltip when disabled and an "Indexando" notice (no polling)
- [x] 1.5 ADR 0023, `docs/adr/README.md`; README: env var, `curl` for sync
- [x] 1.6 Local check (emulator for S3, fake for Bedrock): the three statuses; 409 while a job runs; `bun run build`
- [x] 1.7 `backend/build.sh`, `terraform apply`, page deploy (run by the user)
- [x] 1.8 Check: upload a PDF → "Atualizar" until it's in "Aguardando" → "Sincronizar com IA" → "Indexando…" → "Atualizar" until it has no label, and the chat finds it
