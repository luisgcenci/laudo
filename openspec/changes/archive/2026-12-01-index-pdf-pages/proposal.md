## Why

Citations point to the wrong page: `Unidade 1.pdf` p.4 text is cited as p.2. Bedrock's default chunking (~300
tokens) packs several sparse slide pages into one chunk, and the chunk gets one page number. In the
`multi-pdf-eval-questions` baseline, Unidade pages are 1 to 3 off; Aula pages (denser) are exact. Goal: no chunk
crosses a page boundary, so every citation's page is the page the text is on.

## What Changes

- New `backend/scripts/split_pages.py`: for each PDF at the top of the documents bucket, writes one PDF per page to
  `pages/<file>/<n>.pdf`, plus `pages/<file>/<n>.pdf.metadata.json` with `{"metadataAttributes": {"file": "<file>", "page": <n>}}`.
  Pages with no extractable text are skipped (2 of 328 today; the KB can't search them now either).
  Runs by hand between upload and ingestion, and is incremental: after a successful run it writes an empty marker
  `split-pages/last-run`, and the next run only splits PDFs uploaded (`LastModified`) after that marker, so new or
  replaced PDFs. Already split files aren't downloaded or read again. A PDF uploaded while the script runs would be
  missed; uploads and the split are done by the same person, one after the other.
- `infra/kb.tf`: the data source only indexes `pages/` (`inclusion_prefixes`). Chunking stays the default, so a
  dense page can still become several chunks, but never mixes two pages.
- `backend/app/ask/service.py` and `evals/run.py`: citation `file` and `page` come from the `file` and `page`
  metadata instead of the S3 URI and `x-amz-bedrock-kb-document-page-number`. So a citation still says
  `Unidade 1.pdf, p. 4`, and the link opens the original PDF (`GET /documents/Unidade 1.pdf`) at that page.
  No frontend change.
- `backend/app/documents/service.py`: `GET /documents` lists only top-level objects (`Delimiter="/"`), so Dados
  keeps showing the original files and not the page copies.
- README "New documents": upload, run `split_pages.py`, then start the ingestion job.
- The script lives in `backend/scripts/`, outside `app/`, so `build.sh` doesn't ship it (or pypdf) in the Lambda;
  AGENTS.md and the README layout table say so.
- ADR 0012 compares the options (split per page vs. a custom chunking Lambda vs. others) and records the choice.

## Out of scope

- Scanned pages (OCR/Textract).
- Running the split automatically on upload (it's a manual command, like the ingestion job).
- Deleting page copies when an original is removed, or extra pages left when it's replaced by a shorter one (neither has happened yet).
- Changing top-k, prompt or model.

## Success check

Rerun `evals/run.py` and compare with baseline `2026-12-01_142237`: Unidade pages should match `expected_source`
(no longer 1 to 3 off), Aula pages stay exact, and no answer gets worse. Results go in an Outcome section here.

## Outcome

Run `2026-12-01_175206` (after the per-page re-index, Unidade 4 now also indexed) vs baseline `2026-12-01_142237`.
Cited pages; expected in brackets only where it differs.

| id | before | after | answer |
|---|---|---|---|
| 1 | Unidade 1 p.1 | Unidade 1 p.1 | correct, same |
| 2 | Unidade 1 p.2 [4] | Unidade 1 p.4 | correct, same |
| 3 | Unidade 2 p.4, 5 [7] | Unidade 2 p.7 | correct, same |
| 4 | Unidade 2 p.32, 3 | Unidade 2 p.3 | correct, same |
| 5 | Unidade 3 p.1 [2] | Unidade 3 p.2 | correct, same |
| 6 | none | none | "Não encontrado", same |
| 7 | Unidade 3 p.20 [21], Aula p.84 | Unidade 3 p.21, Aula p.84 | still wrong: merges the two start dates |
| 8 | Unidade 3 p.19-20, Aula p.84, 89 [85] | Unidade 3 p.20-21, Aula p.85, 95 | correct, same |
| 9 | Aula p.80 [83], Unidade 1 p.12 [Unidade 2 p.26] | Aula p.83, Unidade 2 p.26, Unidade 1 p.14 | correct, now also names who provides the manual |
| 10 | Unidade 1-3, not Unidade 3 p.21 | Unidade 2 p.27, Unidade 3 p.21 | half → correct: now has the p.21 list |
| 11 | Unidade 2 p.16 [17], Aula p.50 | Unidade 2 p.17, Aula p.50 | correct, same |

Every expected source is now cited at its exact page (11 of 11 questions), Aula included. Citations per answer
dropped from up to 8 to at most 4. No answer got worse; 10 got better; 7 is still wrong (a prompt issue, not
retrieval). Unidade 4 wasn't cited by any question.
