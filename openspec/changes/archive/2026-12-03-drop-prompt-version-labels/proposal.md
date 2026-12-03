## Why

Prompts are called "v1" / "v2" across code, specs and docs, but there is no official versioning (and shouldn't be
before a GA). The labels suggest a release scheme that doesn't exist. A prompt is identified by the ADR that holds
its text.

## What Changes

Wording only; no prompt text, code behavior or decision changes.
- Code comments: `backend/app/ask/service.py` ("Prompt v1" → "Answer prompt, from docs/adr/0004"; "Rewrite prompt
  v2" → "Rewrite prompt, from docs/adr/0014"), `evals/run.py` (same as the first).
- Living specs: `ask-lambda` ("prompt v1 from ADR 0004" → "the answer prompt from ADR 0004"; "rewrite prompt v2 from
  ADR 0014" → "the rewrite prompt from ADR 0014"), `eval-runner` (same as the first).
- `docs/adr/README.md`: row "Prompt version | v1 (text in ADR 0004)" → "Answer prompt | text in ADR 0004"; the
  follow-up row says "rewrite prompt (text in ADR 0014)"; ADR 0014's title and link follow the rename below.
- ADRs 0004, 0013, 0014: drop "v1"/"v2" from their wording, and rename 0014 to
  `0014-rewrite-prompt-leave-non-questions-unchanged.md`. This is an explicit exception to ADR rule 3 (never edit an
  accepted ADR): only the labels change, not what was decided.
- `AGENTS.md` rules 4 and 6: "prompt version" → "prompt (by its ADR)"; rule 6 becomes "Changing the prompt means a new
  ADR with the new prompt text, and updating the Current setup table."

## Out of scope

- Archived changes (`openspec/changes/archive/`, including the folder `2026-12-03-rewrite-prompt-v2`) and dated eval
  results/baselines: they are records of what happened, left as they are.
- Real product versions ("Titan Text Embeddings v2", "AWS CLI v2").
- The answer-prompt change (`answer-prompt-no-openers`), already written without labels.

## Order

Do this change first and commit it, then the answer-prompt change, since both touch `service.py`, `evals/run.py`,
the living specs and `docs/adr/README.md`.

## Success check

`git grep -n -i -E "prompt v[0-9]|\bv[12]\b"` outside `openspec/changes/archive/`, `evals/` results/baselines and
the lock files only finds Titan and AWS CLI; `openspec validate --all` passes; links in `docs/adr/README.md` resolve.
