## ADDED Requirements

### Requirement: Status of each file
Each entry of `GET /documents` SHALL hold `status`: `processing` when the marker `split-done/<name>.done` doesn't
exist or is older than the file, `pending` when the marker is newer than the start of the last `COMPLETE` ingestion
job of the data source, and `ready` otherwise. The response SHALL also hold `syncing`, true while an ingestion job is `STARTING` or
`IN_PROGRESS`.

#### Scenario: Just uploaded
- **WHEN** a PDF was uploaded and `laudo-split` hasn't finished writing its pages
- **THEN** its `status` is `processing`, even if some pages are already written

#### Scenario: Split, not indexed
- **WHEN** all its pages and its marker are written and no ingestion job has completed since
- **THEN** its `status` is `pending`

#### Scenario: Indexed
- **WHEN** an ingestion job that started after its marker was written has completed
- **THEN** its `status` is `ready`

### Requirement: Start indexing
`POST /documents/sync` SHALL start an ingestion job on the Knowledge Base's data source and answer 202. If a job is
already running it SHALL answer 409 and start nothing. The `laudo-api` role SHALL be allowed to start and list
ingestion jobs on that Knowledge Base.

#### Scenario: Sync
- **WHEN** a logged-in user requests `POST /documents/sync` and no job is running
- **THEN** the response is 202 and `GET /documents` shows `syncing: true` until the job ends

#### Scenario: Already running
- **WHEN** a job is running
- **THEN** the response is 409
