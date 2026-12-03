## 1. Rewrite follow-ups

- [x] 1.1 `ask/router.py`: `AskRequest` gets `history: list[Turn] = []`, `Turn` = `question` + `answer`
- [x] 1.2 `ask/service.py`: `ask(question, history)`; when `history` is not empty, rewrite with `Converse` (prompt v1 from ADR 0013), print the result, use it for `retrieve_and_generate`
- [x] 1.3 Run locally with `uvicorn`; the success check in the proposal passes, and a request without `history` answers as before

## 2. Deploy and record

- [x] 2.1 `backend/build.sh`, `terraform apply`; the same follow-up works through the API with curl
- [x] 2.2 ADR 0013 accepted, `docs/adr/README.md` list + Current setup row; README `/ask` example if it shows the body
