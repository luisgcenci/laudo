# 0014. Rewrite prompt: leave non-questions unchanged

- Date: 2026-12-03
- Status: superseded by 0017

## Context

With the rewrite prompt from ADR 0013, "oi" after a fissure question was rewritten into the fissure question and
answered it again. A greeting or a thanks has nothing to resolve from the conversation.

## Options considered

- New rewrite prompt: tell the rewrite to return messages that aren't questions about the files unchanged; one sentence, no new call
- Classify the message first (question vs. small talk) and answer small talk without searching: friendlier, but a new step and a new reply path
- Keep the prompt from ADR 0013: simplest, but the chat repeats old answers

## Decision

This rewrite prompt replaces the one in ADR 0013; the rest of ADR 0013 stays.

Rewrite prompt (system):
"Reescreva a última mensagem do usuário como uma pergunta completa e independente, em português, usando a conversa
anterior apenas para entender a que ela se refere. Se ela já for completa, ou não for uma pergunta sobre os
arquivos (por exemplo, uma saudação como "oi" ou um agradecimento), devolva-a sem mudanças. Responda somente com a
mensagem."

## Evidence

Local run on 2026-12-03 with an earlier turn in `history`: "oi", "okadn", "boaaa" and "Você tá ai?" were left
unchanged by the rewrite, so they no longer repeat the earlier topic. The answer step (answer prompt, ADR 0004) still
replies to small talk on its own ("boaaa" → "Boa! 👋", "você tá aí?" → "Sim, estou aqui!", no citations) instead of
"Não encontrado nos seus arquivos."; that is a gap in the answer prompt, not in the rewrite.
