# 0022. Index one text file per page

- Date: 2026-12-07
- Status: accepted

## Context

The one-page PDFs from ADR 0012 hold a copy of every shared font and image: 5 PDFs (24 MB) made 400 MB under
`pages/`, most of the 10 GB storage cap. The Knowledge Base only needs each page's text.

## Options considered

- Keep one-page PDFs, compressed with pypdf: still 371 MB (7% less)
- One `.txt` per page with the same `file` + `page` metadata: 0,14 MB; the text comes from pypdf instead of Bedrock's PDF parser
- Don't count `pages/` against the cap: hides the cost instead of removing it

## Decision

Split each PDF into one `.txt` per page (`page.extract_text()`) under `pages/`, with the same `.metadata.json`. Pages
still never share a chunk, and citations still come from the metadata.

## Evidence

Measured on the 5 PDFs: 400 MB of page PDFs vs 0,14 MB of page text. Eval run `2026-12-07_114221` (all 17) vs the
last run of each question (`2026-12-03_125323`, else `2026-12-03_114410`): 16 of 17 the same (same pages cited, the
4 traps and "obrigado" still "Não encontrado"); 9 slightly worse (loses "construtora only without incorporação" and
its Unidade 2 p.26 citation). Accepted for a 2800x smaller `pages/`.
