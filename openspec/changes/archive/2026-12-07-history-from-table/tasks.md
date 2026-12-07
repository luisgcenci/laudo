## 1. History from the table

- [x] 1.1 `conversations/`: `get_turns` (repository), `get_history` (service), `save_turn` takes the number; drop `count_turns`
- [x] 1.2 `ask/`: drop `history`/`Turn` from the request; history from `conversations.get_history`; `rewrite` on dicts
- [x] 1.3 `AiChat.tsx`: send only `question` and `conversation_id`
- [x] 1.4 ADR 0020, 0013 `superseded by 0020`, `docs/adr/README.md`; README local `curl` examples without `history`
- [x] 1.5 Local check: first question, then "e qual norma vale para concreto?" with only the id; logs show the rewrite, table has TURN#0001-0002
- [x] 1.6 `backend/build.sh`, `terraform apply`, frontend deploy (run by the user later)
