# 0013. Own the conversation history and rewrite follow-ups

- Date: 2026-12-03
- Status: superseded by 0020

## Context

The chat becomes a conversation. Follow-ups like "e o prazo dele?" can't be searched as they are, and conversations
older than 24h must still continue (and will be saved later), so the history can't live only in Bedrock.

## Options considered

- Bedrock sessions (`sessionId` on `RetrieveAndGenerate`): about 3 lines, Bedrock rewrites follow-ups; history hidden from us and gone after 24h
- Our own history + one `Converse` call to rewrite the follow-up, then `RetrieveAndGenerate` as before: history ours, citations and the answer prompt unchanged; one extra cheap call per follow-up; the answer step doesn't see the history
- `Retrieve` + `Converse` with the full history: the answer sees the history, exact tokens; still needs the rewrite for retrieval, own citations, supersedes 0001
- Sending a window or summary of the history instead of all of it: cheaper on long chats, but no data yet that chats get long

## Decision

The client sends the full history with each `/ask`; when it's not empty, Haiku rewrites the question with the rewrite
prompt below, and `RetrieveAndGenerate` answers the rewritten question.

Rewrite prompt (system):
"Reescreva a última pergunta do usuário como uma pergunta completa e independente, em português, usando a conversa
anterior apenas para entender a que ela se refere. Se ela já for completa, devolva-a sem mudanças. Responda
somente com a pergunta."

## Evidence

Local run on 2026-12-03: "e qual o prazo mínimo dela?" after "O que é vida útil de projeto?" was rewritten to
"Qual é o prazo mínimo da vida útil de um projeto?", and asking that question directly gives the same response
("Não encontrado nos seus arquivos."), so the rewrite works. That this question finds nothing is a separate
retrieval gap. A question with no history makes no `Converse` call. Deployed run the same day: "e qual norma eles
devem atender se forem de concreto?" after the fissure question answered NBR 6118 (Unidade 2 p.7).
