# Architecture decision records

One file per decision. Read **Current setup** for what runs today; read an ADR for *why*.

## Current setup

<!-- Update this table in the same change as any ADR that changes it. -->

| | value | ADR |
|---|---|---|
| Retrieval + generation | Bedrock KB `RetrieveAndGenerate` | [0001](0001-use-bedrock-knowledge-base-retrieve-and-generate.md) |
| Generation model | Claude Haiku 4.5 (EU inference profile) | [0002](0002-use-claude-haiku-4-5-for-generation.md) |
| Top-k (chunks retrieved) | 10 | [0003](0003-retrieve-10-chunks.md) |
| Answer prompt | text in ADR 0015 (same not-found string as ADR 0004) | [0015](0015-answer-prompt-no-openers.md) |
| Answer temperature | 0 | [0016](0016-answer-at-temperature-zero.md) |
| Follow-up questions | Client sends `conversation_id`; the backend reads the turns from `laudo-conversations` and Haiku (`Converse`) rewrites the question with the rewrite prompt (text in ADR 0017) before `RetrieveAndGenerate` | [0020](0020-read-history-from-the-conversations-table.md), [0017](0017-rewrite-only-rephrases-never-answers.md) |
| Indexing | Each upload split into pages by the `laudo-split` Lambda (S3 event); after each batch Dados calls `POST /documents/sync`, which writes `flags/sync-wanted`; the job starts once no file is still being split (by the API or by the split that ends last); one batch at a time; status per file from the `split-done/` marker's time and the ingestion jobs | [0024](0024-index-automatically-after-each-batch.md) |
| Indexed unit | One text file per page (pypdf) under `pages/` in the documents bucket, original file + page in metadata; default chunking | [0022](0022-index-one-text-file-per-page.md) |
| Vector store | Amazon S3 Vectors (eu-central-1), index `laudo-docs` in bucket `laudo-vectors-<account id>`, in Terraform | [0008](0008-own-s3-vectors-index-in-terraform.md) |
| Compute | One Lambda `laudo-api` (Python 3.13) running a FastAPI app, behind HTTP API `POST /{proxy+}` with Cognito JWT auth; Kubernetes ruled out | [0005](0005-no-kubernetes.md), [0011](0011-serve-the-api-from-one-fastapi-lambda.md) |
| Backend structure | Modular monolith: one folder per feature, `router` → `service` → `repository`, features talk only through services, clients via `Depends` | [0019](0019-backend-modular-monolith-with-depends.md) |
| Conversations | DynamoDB `laudo-conversations` (on-demand), `PK = CONV#<id>`, `SK = META` or `TURN#0001`…; GSI `by-user` (`user` + `updated_at`) lists them by last message | [0021](0021-list-conversations-by-last-message.md) |
| Infra as code | Terraform, local state, `laudo-infra` profile | [0007](0007-deploy-with-terraform.md) |
| Frontend | React + Vite + Mantine in TypeScript (Bun), on S3 + CloudFront | [0009](0009-use-typescript-only-in-the-frontend.md) |
| Web login | Amplify Auth (`USER_PASSWORD_AUTH`), session kept in localStorage | [0010](0010-use-amplify-auth-for-login.md) |

## Rules

1. Write an ADR only for a decision that is **hard to reverse** or where **options were compared** (e.g. a model swap backed by an eval run). Renames, refactors and bug fixes don't get one.
2. Copy [0000-template.md](0000-template.md) to the next free number. Keep it short: about five lines of content.
3. **Never edit an accepted ADR.** To change a decision, write a new ADR and set the old one's status to `superseded by NNNN`. That status line is the only edit allowed.
4. In the same change, add the ADR to the list below and update **Current setup** if it changes.

## Decisions

- [0001. Use Bedrock Knowledge Base RetrieveAndGenerate](0001-use-bedrock-knowledge-base-retrieve-and-generate.md): accepted
- [0002. Use Claude Haiku 4.5 for generation](0002-use-claude-haiku-4-5-for-generation.md): accepted
- [0003. Retrieve 10 chunks per question](0003-retrieve-10-chunks.md): accepted
- [0004. Custom Portuguese prompt with a fixed not-found string](0004-custom-portuguese-prompt-with-fixed-not-found-string.md): superseded by 0015
- [0005. Do not use Kubernetes](0005-no-kubernetes.md): accepted
- [0006. Use Amazon S3 Vectors as the vector store](0006-use-s3-vectors-as-vector-store.md): superseded by 0008
- [0007. Deploy with Terraform](0007-deploy-with-terraform.md): accepted
- [0008. Use our own S3 Vectors index, defined in Terraform](0008-own-s3-vectors-index-in-terraform.md): accepted
- [0009. Use TypeScript only in the frontend](0009-use-typescript-only-in-the-frontend.md): accepted
- [0010. Use Amplify Auth for login in the web app](0010-use-amplify-auth-for-login.md): accepted
- [0011. Serve the API from one FastAPI Lambda](0011-serve-the-api-from-one-fastapi-lambda.md): accepted
- [0012. Index one file per PDF page](0012-index-one-file-per-pdf-page.md): superseded by 0022
- [0013. Own the conversation history and rewrite follow-ups](0013-own-conversation-history-and-rewrite-follow-ups.md): superseded by 0020
- [0014. Rewrite prompt: leave non-questions unchanged](0014-rewrite-prompt-leave-non-questions-unchanged.md): superseded by 0017
- [0015. Answer prompt: start with the content, no agreement openers](0015-answer-prompt-no-openers.md): accepted
- [0016. Generate answers at temperature 0](0016-answer-at-temperature-zero.md): accepted
- [0017. Rewrite prompt: only rephrase the question, never answer it](0017-rewrite-only-rephrases-never-answers.md): accepted
- [0018. Store conversations in DynamoDB, one item per turn](0018-store-conversations-in-dynamodb.md): superseded by 0021
- [0019. Backend: one folder per feature, layered, wired with Depends](0019-backend-modular-monolith-with-depends.md): accepted
- [0020. Read the conversation history from the table, not from the client](0020-read-history-from-the-conversations-table.md): accepted
- [0021. Conversations table: list by last message](0021-list-conversations-by-last-message.md): accepted
- [0022. Index one text file per page](0022-index-one-text-file-per-page.md): accepted
- [0023. Split on upload, index on demand](0023-split-on-upload-index-on-demand.md): superseded by 0024
- [0024. Index automatically after each batch](0024-index-automatically-after-each-batch.md): accepted
