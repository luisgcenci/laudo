## 1. Sidebar

- [x] 1.1 `infra/api.tf`: output `conversations_url`; README: `VITE_CONVERSATIONS_URL`
- [x] 1.2 `Home.tsx`: chat state (`turns`, `pending`, `conversationId`, `conversations`), load the list, open one, new one
- [x] 1.3 `AiChat.tsx`: state from props; reload the list after each answer; "Nova conversa" button removed
- [x] 1.4 `Sidebar.tsx`: "Conversas" with "Nova conversa" and the titles; disabled while loading
- [x] 1.5 `bun run build`; local check: reopen an old conversation, follow-up in it moves it to the top, switch to Dados and back keeps it
- [x] 1.6 `terraform apply` (output only, done), frontend deploy (run by the user later)
