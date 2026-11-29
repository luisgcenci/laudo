## Why

The ID token only lives in React state, so every reload sends Dad back to the login, and after an hour the token
expires and asking silently fails. Keeping the session in the browser and refreshing the token by hand would mean
writing token storage and refresh code ourselves.

## What Changes

- Add `aws-amplify` and use only its auth part (`aws-amplify/auth`), replacing the hand-written Cognito `fetch`.
- `main.tsx`: `Amplify.configure` with the `laudo` pool id and `laudo-web` client id from `frontend/.env.local`
  (new `VITE_USER_POOL_ID`).
- `Login.tsx`: `signIn` with `USER_PASSWORD_AUTH` (the only flow the client allows). Amplify keeps the tokens in
  localStorage.
- `App.tsx`: on load, `fetchAuthSession` decides between login and chat, so a reload stays logged in.
- `AiChat.tsx`: gets a fresh ID token from `fetchAuthSession` before each `/ask` (Amplify refreshes it with the
  refresh token when it has expired). No `token` prop anymore.
- ADR 0010 "Use Amplify Auth for login in the web app", added to `docs/adr/README.md` and Current setup.

## Out of scope

- Logout button (next change), first-login password change, forgot password, Amplify UI components.

## Outcome

- `aws-amplify` installed; login goes through Amplify Auth, and a reload stays logged in.
