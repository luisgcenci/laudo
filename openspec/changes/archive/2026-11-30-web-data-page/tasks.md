## 1. Dados page

- [x] 1.1 `Sidebar.tsx`: "Home" and "Dados" `NavLink`s at the top; `Home.tsx` switches the main area between `AiChat` and `Dados`
- [x] 1.2 `Dados.tsx`: fetch `GET /documents` with the ID token, show a grid of file icons with names; `VITE_DOCUMENTS_URL` in README
- [x] 1.3 `bun run build` passes; on localhost, "Dados" shows the bucket's files and "Home" shows the chat again
