## ADDED Requirements

### Requirement: Storage used and cap
The `GET /documents` response SHALL also hold `used_bytes`, the total size of every object in the documents bucket
(including the `pages/` copies), and `max_bytes`, the storage cap of 10 GB (10 × 1024³ bytes).

#### Scenario: Storage used
- **WHEN** a logged-in user requests `GET /documents`
- **THEN** `used_bytes` equals the Total Size of `aws s3 ls --recursive --summarize` on the bucket, and `max_bytes` is 10737418240
