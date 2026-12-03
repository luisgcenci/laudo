## Why

After a question about fissures, typing "oi" answered the fissure question again. Rewrite prompt v1 turns every
message into a full question using the conversation, so a greeting or a "obrigado" gets rewritten into the last topic.
A message that isn't a question about the files should be left as it is.

## What Changes

- Rewrite prompt v2 (in ADR 0014): same as v1, plus: if the message is not a question about the files (a greeting
  like "oi", a thanks), return it unchanged.
- `ask/service.py`: `REWRITE_PROMPT` gets the v2 text. Nothing else changes: "oi" then goes to RetrieveAndGenerate
  as "oi", which today answers "Não encontrado nos seus arquivos."
- ADR 0014 records prompt v2; `docs/adr/README.md` list and Current setup ("rewrite prompt v2").

## Out of scope

- Replying to greetings with a greeting (needs telling greetings apart from questions before the search; a bigger change).
- The answer prompt (v1, ADR 0004) and single-turn evals: unchanged.

## Success check

Locally with uvicorn and curl, each with the fissure question and its answer as `history`:
- "oi" and "obrigado" are logged as `Rewritten question: oi` / `obrigado`, and don't answer about fissures.
- "e qual norma eles devem atender se forem de concreto?" is still rewritten into a full question about concrete (no regression).
