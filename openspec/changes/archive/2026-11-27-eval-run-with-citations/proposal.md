## Why

> "okay for this regression test.. is sending u the screenshots the most productive way? Like i would send just as text but then we dont have the citations.. do we care about the citations?"

## What Changes

- New `evals/run.py`: reads `evals/questions.csv`, asks each question with RetrieveAndGenerate (Claude Haiku 4.5,
  top-k 10, prompt v1 from ADR 0004) and writes `evals/results/<date_time>.csv`, one row per question, with citations.
- Bedrock's English fallback is shown as "Não encontrado nos seus arquivos."
- KB id and model ARN come from env vars (`.env`); credentials from the `laudo` profile.
- Out of scope: automatic grading, cost tracking, CI, Lambda, packaging, extra CLI options.

## Outcome

Checked against the 2026-11-26 baseline: answers and sources line up, no screenshots needed.
