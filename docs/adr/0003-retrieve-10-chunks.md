# 0003. Retrieve 10 chunks per question

- Date: 2026-11-26
- Status: accepted

## Context

Fewer chunks are cheaper; too few drop facts. Q5 needs several facts plus an exception rule from one page.

## Options considered

- 5 chunks: cheaper input, risk of missing parts of multi-fact answers
- 10 chunks: complete answers in the baseline, roughly double the input tokens

## Decision

`numberOfResults = 10` as the baseline. Revisit with an eval run at k=5 once the eval set has 20+ questions.

## Evidence

Baseline run above at k=10. No k=5 run yet.
