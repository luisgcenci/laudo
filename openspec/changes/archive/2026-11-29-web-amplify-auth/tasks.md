## 1. Amplify login

- [x] 1.1 `VITE_USER_POOL_ID` in `.env.local`, `Amplify.configure` in `main.tsx`
- [x] 1.2 `signIn` in `Login.tsx`, `fetchAuthSession` in `App.tsx` and before each `/ask` in `AiChat.tsx`, ADR 0010
- [x] 1.3 `bun add aws-amplify`, `bun run build` passes, a reload stays logged in
