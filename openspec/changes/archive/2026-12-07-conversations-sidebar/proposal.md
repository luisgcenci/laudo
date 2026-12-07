## Why

Conversations are saved, listed and can be opened by the API, but the page can't show them: after a reload or
"Nova conversa" the old ones are gone from view. Last step of saving conversations: a list in the sidebar to reopen
them, like other chat apps. It also keeps the chat when switching to Dados (the dropped step 4).

## What Changes

- Chat state moves up into `Home.tsx`: `turns`, `pending`, `conversationId` and the `conversations` list.
  `AiChat` gets them as props and still sends the question; `Sidebar` gets the list and the callbacks.
- `Sidebar.tsx`: under Home and Dados, a "Conversas" section with "Nova conversa" and the titles, latest message
  first, the open one highlighted. Clicking a title loads it with `GET /conversations/{id}` and shows the chat.
- The list loads at login and again after every answer (so the conversation moves to the top).
- "Nova conversa" moves from above the input to the sidebar. It and the titles are disabled while an answer is
  loading (an answer arriving after a switch would land in the wrong conversation).
- `VITE_CONVERSATIONS_URL` (new Terraform output `conversations_url`, same pattern as `documents_url`); README.

## Out of scope

- Dates or grouping ("Hoje", "Ontem"), search, renaming, deleting, a collapsible or mobile sidebar.
- Reopening the last conversation after a reload (a reload still starts a new chat; the old one is in the list).

## Outcome

- Mocked-API run: reopen, follow-up moves it to the top, disabled while loading, Dados and back keeps the chat.
- First real try got 404 on opening: the Lambda zip came from a build made before `open-conversation`; after
  `backend/build.sh` + `terraform apply` it worked and the user approved.
