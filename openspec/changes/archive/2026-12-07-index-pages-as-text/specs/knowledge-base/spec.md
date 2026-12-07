## MODIFIED Requirements

### Requirement: One indexed file per PDF page
Each PDF at the top level of the documents bucket SHALL also be stored as one text file per page with extractable
text, at `pages/<file>/<n>.txt`, with `pages/<file>/<n>.txt.metadata.json` holding
`{"metadataAttributes": {"file": "<file>", "page": <n>}}`. The data source SHALL index only the `pages/` prefix, so no
chunk holds text from two pages. After each successful run the split script SHALL write the marker
`split-pages/last-run`, and SHALL only split PDFs uploaded after the previous marker (all of them when there is none).

#### Scenario: Page copies written
- **WHEN** the user runs `backend/scripts/split_pages.py`
- **THEN** `pages/Unidade 1.pdf/` holds one `.txt` and one metadata file for each of its pages with text, and no PDF

#### Scenario: Already split
- **WHEN** the script runs again and `<file>` was uploaded before the marker `split-pages/last-run`
- **THEN** `<file>` is skipped without being downloaded, and nothing under `pages/<file>/` is written

#### Scenario: Original replaced
- **WHEN** `<file>` is uploaded again after it was split
- **THEN** the next run splits it again and overwrites its page copies

#### Scenario: Only pages indexed
- **WHEN** an ingestion job has run and `retrieve` runs with a question from the eval set
- **THEN** every chunk returned comes from `s3://laudo-docs-<account id>/pages/` and has `file` and `page` metadata

#### Scenario: Page copies are small
- **WHEN** all PDFs have been split
- **THEN** everything under `pages/` together is smaller than the originals
