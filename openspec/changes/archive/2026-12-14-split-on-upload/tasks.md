## 1. Split on upload

- [x] 1.1 `backend/app/documents/split.py`; `pypdf` into the Lambda dependencies (`pyproject.toml`, `uv.lock`)
- [x] 1.2 `infra/lambda_split.tf`: Lambda `laudo-split`, role, S3 invoke permission; `infra/s3_documents.tf`: bucket notification (`.pdf`, `.PDF`)
- [x] 1.3 Remove `backend/scripts/split_pages.py`; README "New documents" and re-split
- [x] 1.4 Local check (emulator, done): an upload event for `Teste.PDF` writes its `.txt` pages; a replaced file with fewer pages leaves none of the old extra pages; `pages/x.pdf` and `notas.docx` are ignored
- [x] 1.5 `backend/build.sh`, `terraform apply`, delete `split-pages/last-run` (run by the user)
- [x] 1.6 Check: upload a PDF from Dados → `aws s3 ls s3://laudo-docs-<account id>/pages/<file>/` lists its pages within a minute
