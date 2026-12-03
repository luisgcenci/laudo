## 1. Show the conversation

- [x] 1.1 `AiChat.tsx`: a `turns` list in state instead of `result`; render each turn (question bubble, answer, its links)
- [x] 1.2 On send: empty the box, send `history` from `turns`, show the pending question with the loading line, scroll to it
- [x] 1.3 `bun run build`; locally (uvicorn + `bun run dev`): ask a question, then a follow-up; both turns show with their own links, and the follow-up answer fits the first question

## 2. Deploy

- [x] 2.1 Deploy the frontend (README "Deploy"); the same check on the CloudFront URL (run by the user later)
