## Why

"If dad drops 20 pdfs, i'd expect the index sync to happen after those 20 files are uploaded and splitted", and
"basically just the banner on the top saying whether things are in process (spliting or indexing) or not is enough".
Today Dad has to click "Sincronizar com IA" himself and read a filter and labels to know what's going on.

## What Changes

- A flag object `flags/sync-wanted` means "index once nothing is being split". In `documents/service.py`,
  `sync_if_ready(client, agent)`: if the flag exists and no file is `processing`, start the ingestion job and delete
  the flag (a 409 from Bedrock counts as started). Two callers:
  - `POST /documents/sync`: writes the flag, then calls `sync_if_ready`. Still 202; no more 409.
  - `split.py`: after writing its marker, calls `sync_if_ready`. So the split that finishes last starts the job.
  The order (flag before the check in the API, marker before the check in the split) means no split is missed; two
  splits finishing together both try, and the second one's 409 is ignored.
- `GET /documents`: `syncing` is also true while the flag exists, so the upload 409 and the page cover the gap
  between the last split and the job.
- `laudo-split`: env vars `LAUDO_DOCS_BUCKET`, `LAUDO_KB_ID`, `LAUDO_DATA_SOURCE_ID`; IAM: list the whole bucket (it
  needs every file's status), delete `flags/*`, start and list ingestion jobs. `laudo-api`: put and delete `flags/*`.
- `Dados.tsx`:
  - after the last file of a batch, call `POST /documents/sync`;
  - remove "Sincronizar com IA", the Todos/Processando/Aguardando filter, the per-file labels and the header
    "Atualizar";
  - one banner at the top while anything is in progress: "Processando N arquivos…" while a file is `processing`,
    otherwise "Indexando seus arquivos para a IA…" while `syncing`, each with "Isso pode levar alguns minutos." and
    an "Atualizar" link inside it. No banner when nothing is in progress.
- ADR 0024 supersedes 0023 (index automatically after each batch); `docs/adr/README.md` list and Current setup row.
- README: what `POST /documents/sync` does now.

## Out of scope

- A split that fails: its file stays `processing`, so no sync and no uploads until it's fixed by hand (logs in
  `laudo-split`). A job that fails: its files stay `pending` until the next batch's sync picks them up.
- The API keeps returning each file's `status`; the page only uses it to know if anything is processing.
- Deleting files.

## Outcome

Emulator run with a fake Bedrock: two files splitting with the flag set, the job started on the second split and the
flag went away; an upload during the job got 409; two splits ending together started one job; a batch already split
started the job at once. The run caught the last file staying `pending`: its marker and the job start share a second,
so the status rule became `marker > job start` (same second = ready). Changed during the work: the split handler
checks once per event, after its loop; the banner's "Atualizar" shows "Atualizando…" and "Atualizado às HH:MM:SS".
The user deployed and tested it.
