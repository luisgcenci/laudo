## Why

The chat now takes follow-ups ("e qual norma eles devem atender se forem de concreto?"), but the evals only ask
standalone questions, so nothing checks the rewrite step (ADR 0013/0014). A change to the rewrite prompt, the answer
prompt or the model could break follow-ups without any eval noticing.

## What Changes

- `evals/questions.csv`: new column `follows`, the id of an earlier row; empty for standalone questions. New rows:
  - 15 follows 3: "e qual norma eles devem atender se forem de concreto?" → ABNT NBR 6118 (Unidade 2 p.7 / p.3)
  - 16 follows 8: "e a partir de quando esses prazos começam a contar?" → expedição do Habite-se / entrega
    (Unidade 3 p.21; Aula Manutenção p.84)
  - 17 follows 1: "obrigado" → the rewrite leaves it unchanged; the answer doesn't repeat the NBR 15575 parts
- `evals/run.py`: for a row with `follows`, `history` is that earlier row's question and the answer from this same run.
  The runner rewrites the question with one `Converse` call (the rewrite prompt from ADR 0014, temperature 0, same
  text as `backend/app/ask/service.py`), then asks the rewritten question as today.
- Results CSV: new column `rewritten`, the question actually asked (empty for standalone rows).

## Out of scope

- History longer than one earlier turn (no such row yet).
- Making the runner call the backend's `ask()` instead of copying the rewrite (would remove the duplicated prompt
  texts; a separate change if wanted).
- Changing any prompt or the backend.

## Success check

One run: rows 1-14 the same as `2026-12-03_113726`; 15 and 16 have a full standalone `rewritten` question and answer
correctly with the expected sources; 17's `rewritten` is "obrigado" and its answer isn't about NBR 15575. Outcome here.

## Outcome

Run `2026-12-03_114410`. Rows 1-14 are identical to `2026-12-03_113726` (answers and citations), `rewritten` empty.

| id | rewritten | answer |
|---|---|---|
| 15 | "Qual é a norma que componentes estruturais de concreto devem atender em relação à abertura de fissuras?" | NBR 6118 (+ the 0,6 mm limit), Unidade 2 p.7: pass |
| 16 | "A partir da data de expedição do "Auto de Conclusão", denominado "Habite-se"." | Habite-se, Unidade 3 p.21 + Aula p.94: answer right, but the rewrite **answered** the follow-up from the earlier answer instead of rewriting it into a question |
| 17 | "Obrigado" | "Não encontrado nos seus arquivos.", not about NBR 15575: pass |

The runner works as specified. Row 16 found a real gap in the rewrite prompt (ADR 0014): when the earlier answer
already contains the answer, the rewrite step answers instead of returning a question, so the search runs on an
unsourced answer. That's for a separate change to the rewrite prompt.
