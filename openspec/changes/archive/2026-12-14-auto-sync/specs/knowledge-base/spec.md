## ADDED Requirements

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
