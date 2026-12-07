## Why

5 PDFs (24 MB) already use 0,39 GB of the 10 GB cap. Almost all of it is the per-page copies under `pages/`: pypdf
writes every shared font and image into each one-page PDF, so 326 pages take 400 MB, 17 times the originals (Unidade
4: 6 MB → 165 MB). At that rate the cap holds about 0,6 GB of real PDFs. The Knowledge Base only needs each page's
text, which is 0,14 MB for all five.

## What Changes

- `backend/scripts/split_pages.py`: write each page's text (`page.extract_text()`, the same text it already checks
  for emptiness) to `pages/<file>/<n>.txt`, with the same `.metadata.json` (`file`, `page`) beside it, instead of a
  one-page PDF. `PdfWriter` goes away.
- Nothing else reads the page copies: answers, evals and the PDF links get file and page from the metadata, and the
  viewer opens the original (`<file>#page=N`). So citations and links stay the same.
- One-off migration (run by the user): delete the old `pages/**/*.pdf` and their metadata and the marker, run the
  script (it splits all again), start an ingestion job (it drops the deleted PDFs' vectors and embeds the `.txt`).
- Evals on all questions, compared with `2026-12-03_125323`: the text is now pypdf's instead of Bedrock's PDF parser,
  so any answer that got worse goes in the Outcome.
- ADR 0022 supersedes 0012 (0012 already listed `.txt` as an option); `docs/adr/README.md` list + "Indexed unit".
- README "New documents": "one text file per page"; the commands stay the same.

## Out of scope

- The upload changes (paused until this is in; the split Lambda will then write `.txt` too).
- Better text extraction (tables, scanned pages via Textract), compressing PDFs.

## Outcome

The user ran the migration and the evals (`2026-12-07_114221`, all 17 questions), compared per question with its last
run (`2026-12-03_125323` for 1, 3, 8, 15, 16, 17, `2026-12-03_114410` for the rest):

- Same answer and the same cited pages: 1-7, 11-17 (the 4 traps and "obrigado" still "Não encontrado nos seus arquivos.").
- 8 and 10: same content, one extra neighbouring page cited (Aula p. 84, Unidade 2 p. 24).
- 9, slightly worse: still lists what the manual must contain, but says "incorporador, construtor ou fabricante"
  instead of "a construtora only when there's no incorporação", and no longer cites Unidade 2 p. 26.
