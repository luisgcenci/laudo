## 1. Upload form

- [x] 1.1 `infra/lambda.tf`: `s3:PutObject` on `laudo-docs-<account id>/*`; `infra/documents.tf`: bucket CORS for `POST` from localhost and CloudFront
- [x] 1.2 Add `s3:PutObject` on the documents bucket to the `laudo-eval` permission set (run by the user)
- [x] 1.3 `documents/`: `UploadRequest` (schemas), `upload_form` with `NotPdf`/`NoSpace` (service), `POST /documents/upload` (router); `main.py` handlers
- [x] 1.4 README: `curl` for the form and the upload, `laudo-eval` row
- [x] 1.5 Local check (emulator done: `.docx` and `pages/x.pdf` → 400, over the cap → 413, `Teste.PDF` uploads → 204 and listed, missing `size` → 422; moto ignores `content-length-range`, so the user checks that one on the real bucket): a PDF uploads with the form; `.docx` → 400; a size over what's free → 413; a file bigger than the declared `size` → S3 refuses it
- [ ] 1.6 `backend/build.sh`, `terraform apply` (run by the user)
