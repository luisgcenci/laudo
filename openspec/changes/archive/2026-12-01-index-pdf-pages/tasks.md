## 1. Split PDFs into pages

- [x] 1.1 `backend/scripts/split_pages.py`: one PDF + `.metadata.json` per page with text, under `pages/<file>/` in the documents bucket
- [x] 1.2 Run it with `laudo-infra`; check page counts per file in `aws s3 ls --recursive`
- [x] 1.3 Run it again; every PDF is skipped

## 2. Index only the pages

- [x] 2.1 `infra/kb.tf`: `inclusion_prefixes = ["pages/"]` on the data source; `terraform plan`, then `apply`
- [x] 2.2 Start an ingestion job; it ends `COMPLETE` with none failed, and `retrieve` returns only `pages/` URIs

## 3. Map citations back to the original file

- [x] 3.1 `ask/service.py` and `evals/run.py`: `file` and `page` from the `file` / `page` metadata
- [x] 3.2 `documents/service.py`: list only top-level objects
- [x] 3.3 `backend/build.sh`, `terraform apply`; in the web app, a citation opens the original PDF at its page and Dados lists only the originals

## 4. Record

- [x] 4.1 ADR 0012 + `docs/adr/README.md` (list and Current setup); README "New documents"
- [x] 4.2 Run the evals, compare with `2026-12-01_142237`, write the Outcome
