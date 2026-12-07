# 0012. Index one file per PDF page

- Date: 2026-12-01
- Status: superseded by 0022

## Context

Bedrock's default chunking puts several sparse slide pages into one chunk with one page number, so Unidade
citations are 1 to 3 pages off (baseline `2026-12-01_142237`). Dad checks answers by page, so no chunk may cross a page.

## Options considered

- Split each PDF into one-page files with `file` + `page` in a `.metadata.json`: one small script, no new AWS resources; adds a step when uploading and a second copy of each file
- Same split, but pages saved as `.txt` instead of PDF: no doubled storage at scale, but the KB's page parsing is no longer the same as for the originals
- Custom chunking Lambda on the data source: pages stay inside the KB pipeline, but needs a Lambda, an intermediate bucket, IAM and Bedrock's transformation contract
- Semantic or hierarchical chunking: built in, but neither respects page boundaries
- No chunking (one chunk per file): one page number per whole PDF, worse
- Our own ingestion straight into S3 Vectors: full control, but replaces the KB ingestion from ADR 0001

## Decision

Split each PDF into one file per page under `pages/` in the documents bucket, with the original file name and page
in metadata; the data source indexes only `pages/`, with default chunking.

## Evidence

Eval run `2026-12-01_175206` vs `2026-12-01_142237`: every expected source cited at its exact page (11 of 11, was
about half 1 to 3 pages off), no answer worse, one half answer now correct. Re-embedding ~330 pages costs well under $0.01.
