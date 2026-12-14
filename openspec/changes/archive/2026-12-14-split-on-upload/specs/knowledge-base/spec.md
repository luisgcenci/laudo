## REMOVED Requirements

### Requirement: One indexed file per PDF page
**Reason**: The split script and its marker are replaced by a Lambda that splits each upload.
**Migration**: See "One text file per page" and "Split each upload automatically".

## ADDED Requirements

### Requirement: One text file per page
Each PDF at the top level of the documents bucket SHALL also be stored as one text file per page with extractable
text, at `pages/<file>/<n>.txt`, with `pages/<file>/<n>.txt.metadata.json` holding
`{"metadataAttributes": {"file": "<file>", "page": <n>}}`. The data source SHALL index only the `pages/` prefix, so no
chunk holds text from two pages.

#### Scenario: Only pages indexed
- **WHEN** an ingestion job has run and `retrieve` runs with a question from the eval set
- **THEN** every chunk returned comes from `s3://laudo-docs-<account id>/pages/` and has `file` and `page` metadata

#### Scenario: Page copies are small
- **WHEN** all PDFs have been split
- **THEN** everything under `pages/` together is smaller than the originals

### Requirement: Split each upload automatically
Storing a top-level object whose key ends in `.pdf` or `.PDF` in the documents bucket SHALL run the Lambda
`laudo-split`, which SHALL first delete everything under `pages/<file>/` and then write that file's text pages and
metadata. Other keys SHALL NOT be split.

#### Scenario: New upload
- **WHEN** `Teste.PDF` is uploaded from Dados
- **THEN** within a minute `pages/Teste.PDF/` holds one `.txt` and one metadata file for each of its pages with text

#### Scenario: Replaced with fewer pages
- **WHEN** a 10-page `<file>` is replaced by a 6-page version with the same name
- **THEN** `pages/<file>/` holds pages 1 to 6 only

#### Scenario: Not a top-level PDF
- **WHEN** `notas.docx` or anything under `pages/` is stored
- **THEN** nothing is split
