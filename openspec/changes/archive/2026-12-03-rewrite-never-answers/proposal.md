## Why

Eval row 16 ("e a partir de quando esses prazos começam a contar?" after the guarantee question) was rewritten into
an answer ("A partir da data de expedição do Auto de Conclusão…") instead of a question, because the earlier answer
already held it. The search then ran on text taken from the conversation, not on a question, so a wrong earlier answer
could steer what gets searched and cited. The rewrite's only job is to make the question searchable.

## What Changes

- New rewrite prompt (ADR 0017, superseding 0014): states the role of the step instead of adding cases. It only
  rewrites the question so it can be searched on its own; it never answers it and never adds information from the
  conversation. Greetings and thanks still come back unchanged.
- `backend/app/ask/service.py` and `evals/run.py`: `REWRITE_PROMPT` gets the ADR 0017 text (same text in both).
- ADR 0014 status `superseded by 0017`; `docs/adr/README.md` list + Current setup row.

## Out of scope

- The answer prompt, temperature, model, top-k.
- Sending history to the answer step.

## Success check

`evals/run.py` vs `2026-12-03_114410`: row 16's `rewritten` is a question about when the guarantee periods start;
15 and 17 still pass; rows 1-14 unchanged. Outcome here.

## Outcome

Passed (`2026-12-03_125323`, run with `--ids 1,3,8,15,16,17`; rows 2-14 don't use the rewrite). Row 16 rewritten:
"A partir de quando começam a contar os prazos de garantia legal e certificada?" Its answer now cites the Habite-se
date only (the old one also mixed in "5 anos após a Vistoria de Entrega"). Rows 1, 3, 8, 15, 17: identical answers.
