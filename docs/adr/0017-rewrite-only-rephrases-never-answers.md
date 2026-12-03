# 0017. Rewrite prompt: only rephrase the question, never answer it

- Date: 2026-12-03
- Status: accepted

## Context

With the rewrite prompt from ADR 0014, eval row 16 (`2026-12-03_114410`) came back as an answer taken from the earlier
turn, not as a question, so the search ran on unsourced text. The rewrite step must only make the question searchable.

## Options considered

- New prompt that states the step's role (rephrase only; never answer or add information from the conversation): general, no list of cases
- Add a rule for this case only ("if the answer is in the conversation, still return a question"): fixes row 16, but grows case by case
- Check the output in code (e.g. must end with "?"): cheap, but greetings come back unchanged without "?", and it can't tell an answer phrased as a question

## Decision

This rewrite prompt replaces the one in ADR 0014 (system):
"Sua única tarefa é reescrever a última mensagem do usuário como uma pergunta completa e independente, em português,
para que ela possa ser buscada sem a conversa. Use a conversa anterior apenas para entender a que a mensagem se
refere. Nunca responda à mensagem nem acrescente informações da conversa. Se ela já for completa, ou não for uma
pergunta sobre os arquivos (como uma saudação ou um agradecimento), devolva-a sem mudanças. Responda somente com a
mensagem reescrita."

## Evidence

`evals/results/2026-12-03_125323` (rows 1, 3, 8, 15, 16, 17) vs `2026-12-03_114410`: row 16 was rewritten into an
answer ("A partir da data de expedição do Auto de Conclusão…") and is now a question ("A partir de quando começam a
contar os prazos de garantia legal e certificada?"). Rows 15 and 17 are rewritten as before; rows 1, 3, 8, 15, 17 have
identical answers.
