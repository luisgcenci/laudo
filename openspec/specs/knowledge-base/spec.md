# knowledge-base Specification

## Purpose
The Bedrock Knowledge Base and data source that index Dad's files, defined in Terraform.

## Requirements

### Requirement: Knowledge Base made by Terraform
The Knowledge Base `laudo` SHALL be defined in `infra/`, run as role `laudo-kb`, embed with Titan Text Embeddings v2
(1024, float32), store vectors in index `laudo-docs`, and read Dad's files from `laudo-docs-<account id>` through
one data source.

#### Scenario: Files indexed
- **WHEN** an ingestion job runs on the data source
- **THEN** it ends `COMPLETE` with every PDF in the bucket indexed and none failed

#### Scenario: Retrieval from the new bucket
- **WHEN** `retrieve` runs on the new KB with a question from the eval set
- **THEN** the chunks returned come from `s3://laudo-docs-<account id>/`

### Requirement: App and evals use the Terraform Knowledge Base
The ask Lambda SHALL get its Knowledge Base id from the `laudo` Knowledge Base resource in `infra/`, and the eval
runner SHALL use the same Knowledge Base through `LAUDO_KB_ID`.

#### Scenario: Lambda configuration
- **WHEN** `terraform apply` has run
- **THEN** the Lambda's `LAUDO_KB_ID` equals the `kb_id` output

#### Scenario: Eval run on the new Knowledge Base
- **WHEN** the evals run with `LAUDO_KB_ID` set to the `kb_id` output
- **THEN** each answer is compared with the previous run, and any answer that got worse is listed in the change's Outcome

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

### Requirement: Split finished marker
After writing the last page of `<file>`, `laudo-split` SHALL write an empty object `split-done/<file>.done`. It SHALL
NOT be indexed or listed on Dados, and SHALL NOT trigger `laudo-split`.

#### Scenario: Marker after the pages
- **WHEN** `laudo-split` has split `Teste.pdf`
- **THEN** `split-done/Teste.pdf.done` exists and is newer than every object under `pages/Teste.pdf/`

### Requirement: The last split starts the sync
After writing its marker, `laudo-split` SHALL start an ingestion job when `flags/sync-wanted` exists and no file is
`processing`, and then delete the flag. A 409 from Bedrock SHALL count as started.

#### Scenario: Last of the batch
- **WHEN** the flag exists and `laudo-split` finishes the only file still `processing`
- **THEN** an ingestion job starts and the flag is gone

#### Scenario: Others still splitting
- **WHEN** the flag exists and another file is still `processing`
- **THEN** no job starts and the flag stays

#### Scenario: No batch waiting
- **WHEN** the flag doesn't exist
- **THEN** no job starts
