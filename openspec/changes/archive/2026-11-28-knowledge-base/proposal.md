## Why

The Knowledge Base `ZFC5WWRWNF` and its data source were made by hand in the console and read the old bucket.
The new bucket, role and vector index are in Terraform now, so the KB that ties them together should be too.

## What Changes

- `infra/kb.tf`: Knowledge Base `laudo` (role `laudo-kb`, Titan Text Embeddings v2 at 1024 float32, index
  `laudo-docs`) and data source `laudo-docs` on bucket `laudo-docs-<account id>`, with the same chunking as the old
  data source. Output: the new KB id and data source id.
- `laudo-infra` gets Bedrock Knowledge Base permissions and `iam:PassRole` on `laudo-kb` to Bedrock (JSON to merge).
- One sync (ingestion job) to index the PDFs into the new index.

## Out of scope

- Switching the Lambda and evals to the new KB id: next change.
- Deleting the old KB, data source, vector bucket, role and bucket: the change after.

## Outcome

- `laudo-infra` extended with Bedrock Knowledge Base permissions and `iam:PassRole` on `laudo-kb` to Bedrock.
- `terraform apply` created KB `RYB12WQETR` and data source `A9NPNFKW5C` (default chunking; the old data source's
  chunking lookup printed nothing).
- Ingestion job: `COMPLETE`, 3 scanned, 3 indexed, 0 failed.
- `retrieve` for eval question 1 returned chunks from `s3://laudo-docs-692221162391/`, but the top 3 were all
  `Unidade 2.pdf`, not the expected `Unidade 1.pdf`. The eval run in the next change checks whether quality changed.
