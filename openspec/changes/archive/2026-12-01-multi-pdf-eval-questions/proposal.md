## Why

> "let's write it please"

Every eval question today is answered by one page of one PDF. Real questions often need two files (e.g. the
course units and the maintenance class disagree on when the warranty starts). We want a baseline for those
questions before the planned per-page re-index, so we can see whether it helps or hurts them.

## What Changes

- Add 5 questions (ids 7 to 11) to `evals/questions.csv` whose full answer needs two PDFs.
- `expected_source` lists every source, separated by `; ` (e.g. `Unidade 3 p.21; Aula Manutenção p.84`).
- Run `evals/run.py` once and keep the result as the multi-PDF baseline to compare against after the re-index.
- No change to `evals/run.py`: it doesn't read `expected_source`; results are compared by hand.

## Out of scope

- The per-page re-index itself (separate change).
- Automatic grading of answers or sources.

## Outcome

Baseline run `2026-12-01_142237` (before the per-page re-index). Cited pages vs expected in brackets.

| id | both files cited? | answer |
|---|---|---|
| 7 | yes: Unidade 3 p.20 [21], Aula p.84 | wrong: merges the two start dates into one ("entrega ... especificamente Habite-se") instead of flagging the conflict |
| 8 | yes: Unidade 3 p.19-20 [20], Aula p.84, 89 [85] | correct |
| 9 | yes: Aula p.80 [83], Unidade 1 p.12 [Unidade 2 p.26] | correct |
| 10 | no: Unidade 1-3 cited, but not Unidade 3 p.21 | half: formula right, second half is generic instead of the p.21 list |
| 11 | yes: Unidade 2 p.16 [17], Aula p.50 | correct |

Aula pages are exact or close; Unidade pages are 1-3 off, as expected from multi-page chunks.
