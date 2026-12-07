## 1. Usage

- [x] 1.1 `documents/service.py`: `MAX_BYTES`; `used_bytes` (recursive listing with the paginator) and `max_bytes` in `list_documents`
- [x] 1.2 README: `curl` for `/documents` shows the new fields
- [x] 1.3 Local check (emulator, 1500 page copies + 2 originals + marker): `used_bytes` equals the total `aws s3 ls --recursive --summarize` shows for the bucket
- [x] 1.4 `backend/build.sh`, `terraform apply` (run by the user)
- [x] 1.5 README: `laudo-eval` needs `s3:ListBucket` on the documents bucket to run the backend locally (added to its permission set by the user)
