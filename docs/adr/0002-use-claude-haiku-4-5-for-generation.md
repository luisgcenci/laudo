# 0002. Use Claude Haiku 4.5 for generation

- Date: 2026-11-26
- Status: accepted

## Context

The generation model must answer only from the excerpts, in Portuguese, and refuse instead of guessing. Cost matters at one user.

## Options considered

- Claude Haiku 4.5 (EU inference profile): 5/6 correct + 1 partial; opened Q4 with "Sim,"; English default refusal on Q6
- Amazon Nova Pro 1.0: 4/6 + 1 partial; truncated Q5, leaked "resultados da busca" on Q4, partial guess (NBR 6122) on the Q6 trap

## Decision

Use Haiku 4.5. Its issues are prompt issues (see 0004); Nova's guess on the trap question breaks the core "no guessing" rule.

## Evidence

`evals/baselines/2026-11-26_manual_haiku45_vs_novapro.csv`, both models at top-k 10 with the default prompt.
