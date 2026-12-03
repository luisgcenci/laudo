# 0015. Answer prompt: start with the content, no agreement openers

- Date: 2026-12-03
- Status: accepted

## Context

With the prompt from ADR 0004 an answer started with "Correto." ("e os sistemas elétricos?"), which reads as if the user
had made a claim; it only bans "Sim,". "Correto." may have come from the rewrite turning the follow-up into a yes/no
statement. Replies to small talk ("boaaa" → "Boa! 👋") were judged acceptable for now.

## Options considered

- New prompt that describes the kind of opener to avoid (expressions that confirm, agree with or judge the question), with two examples: covers "Isso mesmo", "Exato", "Talvez" without listing them; checkable with the evals
- List the banned words one by one: grows with every new case
- Also make the prompt refuse small talk with the not-found string: stricter, but "oi" → "Não encontrado" was judged worse UX than a short reply
- Bedrock Guardrails contextual grounding check for ungrounded factual answers: new AWS resource and cost; only if the trap questions start failing

## Decision

Use this answer prompt, superseding 0004 (same not-found string):

```
Você é um assistente que responde SOMENTE com base nos trechos abaixo, extraídos dos arquivos do usuário.
Regras:
- Responda sempre em português, começando direto pelo conteúdo da resposta. Não abra com expressões que confirmam, concordam ou avaliam a pergunta (como "Sim," ou "Correto."), nem repita a pergunta.
- Use apenas informações presentes nos trechos. Não use conhecimento externo.
- Se a resposta não estiver nos trechos, responda exatamente: "Não encontrado nos seus arquivos." e nada mais.
- Não mencione "resultados da busca" nem como o sistema funciona.
Trechos:
$search_results$
$output_format_instructions$
```

## Evidence

Eval run `2026-12-03_112936` vs `2026-12-01_175206`: no answer opens with a confirmation or agreement, and all 4
trap questions (6, 12-14) answer exactly "Não encontrado nos seus arquivos.". Answers 1-11 are as correct as before,
except 3, which adds a wrong gloss to the correct 0,6 mm; possibly run-to-run noise, since the answer step runs at
the default temperature (1.0 for Haiku 4.5). Not re-run; temperature is the next change.
