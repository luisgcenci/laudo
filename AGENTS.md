# Agent instructions

Rules for coding agents (Claude Code reads this via CLAUDE.md) and for humans working in this repo.

## Work feature by feature (OpenSpec)

- Every ask becomes an OpenSpec change first: `openspec/changes/<name>/` with `proposal.md` (Why, the problem in plain words;
  What Changes; what's out of scope), `tasks.md`, and delta specs under `specs/` for any behavior it adds or changes.
- If anything is unclear, ask questions before writing the proposal.
- If the ask needs prerequisites (AWS setup, CI, ...), make them separate changes and do them one at a time.
- Write code only after the user approves the proposal, and only what it covers.
- When it's done and the user confirms, archive it (`openspec archive <name>`). Archiving merges its deltas into
  `openspec/specs/`, which always describe how the system behaves now.
- Check with `openspec validate --all`.

## Build minimal, step by step

- Write only the code needed for the step we're on. No handling for cases that don't exist yet, no placeholders, no "for later" options.
- Prefer the simplest construct (dicts over dataclasses, split over regex) until a real need appears.
- One small step per change. Explain what problem it solves, then stop and wait.
- If a more robust version seems worth it, mention it in one line and don't write it.
- The user wants to understand and own every line. This is a learning/portfolio project.

## Project

RAG assistant that answers in Portuguese **only** from the user's own files, with file + page citations, and
answers exactly "Não encontrado nos seus arquivos." when the answer isn't there. See README.md.

## Local setup

- How to set up and run everything: README.md, "Local development setup". Keep it in sync when a change adds a
  tool, env var, profile or command.
- AWS profiles: `laudo-eval` (Bedrock only, for `evals/run.py` and the backend locally) and `laudo-infra` (Terraform, deploys, uploads).
- Backend: FastAPI app in `backend/app/`, one folder per feature (`router.py` → `service.py` → `repository.py` if it owns a database, `schemas.py`;
  other features only through their `service.py`; clients wired with `Depends`, see docs/adr/0019), run locally with
  `uvicorn`; `backend/build.sh` packages it for the `laudo-api` Lambda (and `laudo-split`, which runs
  `app/documents/split.py` on uploads). One-off scripts run by hand go in `backend/scripts/`, outside `app/`, so they
  aren't in the Lambda.
- Infra (`infra/`): one file per AWS resource kind (`lambda_api.tf`, `apigateway.tf`, `s3_documents.tf`, ...). A
  Lambda's file holds its role, policy and invoke permission; a bucket's file holds its settings (CORS, policy,
  notifications); all outputs go in `outputs.tf`.
- No test suite. Checks: `bun run build` (frontend), `backend/build.sh` + `terraform plan` (infra),
  `openspec validate --all`, and the evals when retrieval, prompt or model change.
- Never commit `backend/.env.local`, `frontend/.env.local`, `infra/terraform.tfvars`, Terraform state or `evals/results/`.

## Architecture decisions (docs/adr)

1. Write an ADR only for decisions that are hard to reverse or where options were compared. Not for refactors,
   renames or bug fixes.
2. New ADR: copy `docs/adr/0000-template.md` to the next number. Sections: Context, Options considered,
   Decision, Evidence. About five lines of content.
3. Never edit an accepted ADR. Write a new one and change only the old one's status line to
   `superseded by NNNN`.
4. In the same change, add the ADR to the list in `docs/adr/README.md` and update its **Current setup** table
   if the change affects it (model, top-k, prompt (by its ADR), vector store, ...).
5. If a code change contradicts an accepted ADR (e.g. a different model ARN default, a new vector store),
   stop and propose a superseding ADR instead of silently changing it.
6. Changing the prompt means a new ADR with the new prompt text, and updating the Current setup table.
