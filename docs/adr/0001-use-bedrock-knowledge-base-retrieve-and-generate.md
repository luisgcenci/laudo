# 0001. Use Bedrock Knowledge Base RetrieveAndGenerate

- Date: 2026-11-26
- Status: accepted

## Context

We need retrieval plus a cited answer per question, with no servers to run and near-zero idle cost.

## Options considered

- Bedrock KB `RetrieveAndGenerate`: managed chunking, embeddings and file+page citations in one call; no token usage returned
- `Retrieve` + `Converse`: exact token usage and full prompt control, more code
- Self-built pipeline (pypdf + embeddings + own store): most control, most work

## Decision

Use `RetrieveAndGenerate`. Switching to `Retrieve` + `Converse` stays possible if we need exact token usage or more prompt control.

## Evidence

Console tests on 2026-11-26 returned file+page in the reference metadata (`evals/baselines/2026-11-26_manual_haiku45_vs_novapro.csv`).
