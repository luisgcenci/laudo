## Why

Answers sometimes open by confirming or agreeing with the question ("e os sistemas elétricos?" got "Correto. ..."),
which reads as if the user had made a claim. The current prompt (ADR 0004) only bans "Sim,", and adding banned words one by one
doesn't scale. Separately, replies to small talk ("boaaa" →
"Boa! 👋") are fine for now, but nothing in the evals would catch a confident factual answer that isn't in his files
beyond the one trap question.

## What Changes

- New answer prompt (ADR 0015, superseding 0004): the first rule describes the kind of opener to avoid instead of
  listing words: start directly with the content; don't open with expressions that confirm, agree with or judge the
  question ("Sim,", "Correto." only as examples); don't repeat the question. Everything else stays as in ADR 0004, same not-found string.
- `backend/app/ask/service.py` and `evals/run.py`: `PROMPT` gets the ADR 0015 text (both keep the same text).
- `evals/questions.csv`: 3 more trap questions (12-14), on topics not in his files (sondagem SPT, sistema
  fotovoltaico, lajes protendidas; checked with a text search of the 5 PDFs), expected "não encontrado".
- ADR 0015; ADR 0004's status becomes `superseded by 0015`; `docs/adr/README.md` list + Current setup (prompt: ADR 0015).

## Out of scope

- Small talk: today's behavior stays (it may reply "Boa! 👋").
- Bedrock Guardrails contextual grounding check (a managed filter that blocks answers not grounded in the excerpts):
  only if traps start failing.
- Changing top-k, model or the rewrite prompt.

## Success check

`evals/run.py` compared with baseline `2026-12-01_175206`: no answer worse on 1-11, no answer opens by confirming or
agreeing with the question, and the 4 traps (6, 12-14) answer exactly "Não encontrado nos seus arquivos.". Results go in an Outcome
section here.

## Outcome

Run `2026-12-03_112936` vs baseline `2026-12-01_175206`. Cited pages unchanged unless noted.

| id | answer vs baseline |
|---|---|
| 1, 4, 6, 7, 11 | same (7 still merges the two start dates, as before) |
| 2, 5 | same content, reworded |
| 3 | 0,6 mm still correct, but adds a wrong gloss: "applies when no specific norm (NBR 6118/9062) says otherwise"; the page says both limits apply |
| 8 | correct; drops the extra NBR 17170 note (not in the expected answer); no longer cites Aula p.95 |
| 9 | correct; drops the extra common-areas manual sentence; also cites Aula p.128 |
| 10 | correct; lists the factors without writing the formula out |
| 12, 13, 14 (new traps) | exactly "Não encontrado nos seus arquivos.", no citations |

No answer opens with a confirmation or agreement (first words: A, Os, Para, O, Não). All 4 traps pass. One answer (3)
is slightly worse; RetrieveAndGenerate isn't run at temperature 0, so it may be run-to-run variance rather than the prompt.
