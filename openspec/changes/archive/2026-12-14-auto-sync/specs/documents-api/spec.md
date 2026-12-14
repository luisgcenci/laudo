## REMOVED Requirements

### Requirement: Start indexing
**Reason**: Replaced by "Sync after a batch": the job starts once the batch is split, not on a click.
**Migration**: Call `POST /documents/sync` after a batch's uploads; it answers 202 and no longer 409.

## ADDED Requirements

### Requirement: Sync after a batch
`POST /documents/sync` SHALL write `flags/sync-wanted` and answer 202. If no file is `processing` it SHALL then start
an ingestion job and delete the flag; otherwise the last split does (knowledge-base spec). The `laudo-api` role SHALL be
allowed to write and delete `flags/*`.

#### Scenario: Batch already split
- **WHEN** no file is `processing` and the user requests `POST /documents/sync`
- **THEN** the response is 202, a job starts and the flag is gone

#### Scenario: Batch still splitting
- **WHEN** a file is `processing` and the user requests `POST /documents/sync`
- **THEN** the response is 202, no job starts and `GET /documents` shows `syncing: true`

## MODIFIED Requirements

### Requirement: Status of each file
Each entry of `GET /documents` SHALL hold `status`: `processing` when the marker `split-done/<name>.done` doesn't
exist or is older than the file, `pending` when the marker is newer than the start of the last `COMPLETE` ingestion
job of the data source, and `ready` otherwise. The response SHALL also hold `syncing`, true while an ingestion job is
`STARTING` or `IN_PROGRESS` or `flags/sync-wanted` exists.

#### Scenario: Just uploaded
- **WHEN** a PDF was uploaded and `laudo-split` hasn't finished writing its pages
- **THEN** its `status` is `processing`, even if some pages are already written

#### Scenario: Split, not indexed
- **WHEN** all its pages and its marker are written and no ingestion job has completed since
- **THEN** its `status` is `pending`

#### Scenario: Indexed
- **WHEN** an ingestion job that started after its marker was written has completed
- **THEN** its `status` is `ready`
