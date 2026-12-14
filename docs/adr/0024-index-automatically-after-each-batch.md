# 0024. Index automatically after each batch

- Date: 2026-12-14
- Status: accepted

## Context

ADR 0023 indexed on a click of "Sincronizar com IA". Dad uploads batches (maybe 20 PDFs) and shouldn't have to click
or read per-file statuses; the user wants one sync once the whole batch is uploaded and split. Bedrock runs one
ingestion job per Knowledge Base at a time.

## Options considered

- Keep the button: one more thing for Dad to understand, and he has to come back when the splits are done
- The page polls until the splits end, then syncs: polling cost grows with the bucket; rejected on 2026-12-14
- Each split starts a job when nothing is processing: the next files of the batch may not be uploaded yet, so a job
  starts mid-batch and the rest collide with it
- After a batch, a flag `flags/sync-wanted`; the API or the split that ends last starts the job when nothing is
  processing, and new batches are refused (409) while anything is in progress

## Decision

The last option. Ordering (flag before the check in the API, marker before the check in each split) means no split
is missed; two splits ending together both try and the second one's 409 is ignored. Status per file stays as in 0023.

## Evidence

The user's choice on 2026-12-14; emulator run with a fake Bedrock (auto-sync): batch of 2, job started by the second
split, flag removed; two splits at once started one job.
