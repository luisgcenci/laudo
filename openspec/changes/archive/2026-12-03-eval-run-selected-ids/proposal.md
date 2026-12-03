## Why

Each full eval run costs about $0.10, and while working on one change only a few rows matter (e.g. the follow-ups).
Running all 17 every time wastes money and time.

## What Changes

- `evals/run.py --ids 1,3,8,15,16,17` asks only those rows. Without `--ids`, all rows run as today.
- If a selected follow-up's earlier row isn't selected, it's added automatically (a follow-up can't be asked
  without it).
- README "Evals": one line showing `--ids`.

## Out of scope

- Ranges (`1-5`), named groups, or an error for unknown ids.
- Anything about the prompts or models.

## Outcome

`--ids 1,3,8,15,16,17` wrote `2026-12-03_125323` with exactly those 6 rows, follow-ups using their earlier rows' answers.
