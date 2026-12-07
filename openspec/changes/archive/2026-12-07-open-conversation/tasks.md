## 1. Open

- [x] 1.1 `conversations/`: `get_conversation` (repository, service, with the ownership check, `ConversationNotFound`), `get_history` through it; `GET /conversations/{id}`; 404 handler in `main.py`
- [x] 1.2 README: `curl` for `/conversations/{id}`
- [x] 1.3 Local check: own id returns its turns with citations; another `sub` or a made-up id gets 404 on both `GET` and `/ask`
- [x] 1.4 `backend/build.sh`, `terraform apply` (run by the user later)
