## 1. Save

- [x] 1.1 Merge `dynamodb:PutItem`, `dynamodb:Query` on `table/laudo-conversations` into the `laudo-eval` inline policy (run by the user)
- [x] 1.2 `backend/app/auth.py`: `current_user` dependency (the token's `sub`)
- [x] 1.3 `backend/app/conversations/`: `repository.py` (puts) and `service.py` (`save_turn`); `ask/`: `conversation_id` in `AskRequest`, `ask/service.py` calls `save_turn` and returns the id
- [x] 1.4 `frontend/src/components/AiChat.tsx`: keep and send `conversation_id`; "Nova conversa" clears it
- [x] 1.5 Local check: two questions, then `aws dynamodb query` shows META + TURN#0001 + TURN#0002 under one id
- [x] 1.6 `backend/build.sh`, `terraform apply` (done by the user); frontend deploy (run by the user later)
