# 0016. Generate answers at temperature 0

- Date: 2026-12-03
- Status: accepted

## Context

RetrieveAndGenerate used the model's default temperature (1.0 for Haiku 4.5). The same question could get a
different answer each run, and in eval run `2026-12-03_112936` a wrong gloss on answer 3 couldn't be told apart from noise.

## Options considered

- Temperature 0: same question, same files → (nearly) the same answer; evals compare changes, not randomness; less varied wording, which doesn't matter here
- Keep the default and run each eval question several times: measures variance, but multiplies eval cost and the user still gets varying answers
- A low non-zero value (e.g. 0.2): a middle ground with no reason to prefer it yet

## Decision

Set `textInferenceConfig.temperature` to 0 in the RetrieveAndGenerate `generationConfiguration`, in the backend and the eval runner.

## Evidence

Two eval runs at temperature 0 (`2026-12-03_113648`, `2026-12-03_113726`) gave identical answers and citations on
all 14 questions, and answer 3 lost the wrong gloss seen in `2026-12-03_112936`; no answer got worse.
