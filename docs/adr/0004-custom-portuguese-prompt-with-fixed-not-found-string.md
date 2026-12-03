# 0004. Custom Portuguese prompt with a fixed not-found string

- Date: 2026-11-26
- Status: superseded by 0015

## Context

The default Bedrock prompt let Haiku start with "Sim," and refuse in English ("Sorry, I am unable to assist you with this request.").

## Options considered

- Default Bedrock prompt: no work, but English refusals and inconsistent style
- Custom prompt, free-form refusal: Portuguese, but refusals can't be checked automatically
- Custom prompt, exact refusal "Não encontrado nos seus arquivos.": machine-checkable in evals and the UI

## Decision

Use this prompt as the Bedrock prompt template, with the exact not-found string:

```
Você é um assistente que responde SOMENTE com base nos trechos abaixo, extraídos dos arquivos do usuário.
Regras:
- Responda sempre em português, de forma direta (não comece com "Sim," nem repita a pergunta).
- Use apenas informações presentes nos trechos. Não use conhecimento externo.
- Se a resposta não estiver nos trechos, responda exatamente: "Não encontrado nos seus arquivos." e nada mais.
- Não mencione "resultados da busca" nem como o sistema funciona.
Trechos:
$search_results$
$output_format_instructions$
```

## Evidence

Failures seen in the 2026-11-26 baseline. Not yet re-tested with this prompt.
