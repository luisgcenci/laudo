## Why

The answer step (RetrieveAndGenerate) runs at the model's default temperature (1.0 for Haiku 4.5), so the same
question can get a different answer each run. In run `2026-12-03_112936`, answer 3 added a wrong gloss we can't tell
apart from noise. For a perito's tool, the same question over the same files should give the same answer, and an eval
change should show the effect of the change, not randomness. The rewrite step already runs at temperature 0.

## What Changes

- `backend/app/ask/service.py` and `evals/run.py`: `generationConfiguration` gets
  `"inferenceConfig": {"textInferenceConfig": {"temperature": 0}}`.
- ADR 0016 records the choice; `docs/adr/README.md` list + Current setup row ("Answer temperature | 0").

## Out of scope

- Other inference settings (top-p, max tokens), the prompt, top-k, the model.
- Running each eval question several times to measure variance.

## Success check

Run `evals/run.py` and compare with `2026-12-03_112936`: answer 3 has no gloss about when the 0,6 mm limit applies,
no other answer is worse, and the 4 traps still answer exactly "Não encontrado nos seus arquivos.". A second run gives
the same answers (or nearly; temperature 0 isn't guaranteed bit-identical). Results go in an Outcome section here.

## Outcome

Runs `2026-12-03_113648` and `2026-12-03_113726` vs `2026-12-03_112936`.

- The two runs are identical: same answer text and same citations on all 14 questions.
- Answer 3 is fixed: 0,6 mm "in any situation", and the NBR 6118 / NBR 9062 limits also apply (as on the page), no wrong gloss.
- 4, 6, 9, 12-14 are word-for-word the same as before; the rest are reworded with the same content. 10 writes the
  formula out again and also cites Unidade 4 p.50. No answer is worse; 7 still merges the two start dates.
- All 4 traps answer exactly "Não encontrado nos seus arquivos."; no answer opens with a confirmation.

