## Why

Saving conversations adds the first feature with its own storage and the first call from one feature to another
(ask → conversations). Without a rule, each new feature would wire itself differently, and testing (coming soon) needs
a way to swap the AWS clients for fakes. So the convention is set first, on the code that exists, with no behavior
change.

## What Changes

- ADR 0019, modular monolith: one folder per feature with `router.py` → `service.py` → `repository.py` (only when it
  owns a database), and `schemas.py` for request models. Another feature is reached only through its `service.py`,
  never its repository. Wiring with FastAPI `Depends`.
- `ask/`: `Turn` and `AskRequest` move to `ask/schemas.py`; the two Bedrock clients come into the route with
  `Depends(...)` and are passed to `service.ask(...)`, so a test can override them.
- `documents/`: same, the S3 client through `Depends`. Its bucket is files, not a database, so no repository.
- `AGENTS.md` and `README.md`: the folder layout line.

## Out of scope

- Any test, the conversations feature (the next change, reworked on top of this), the eval runner (it imports nothing
  from `backend/`, so it's unaffected).

## Outcome

Same answers locally (`uvicorn` + `curl /ask`); with fake clients through `app.dependency_overrides`, `/ask` (with and
without `history`, 422 on an incomplete turn) and both `/documents` routes behaved as before.
