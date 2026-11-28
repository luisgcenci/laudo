## Why

To use the page you have to get an ID token from the CLI and paste it in. Dad can't do that. He needs to log in
with his email and password instead.

## What Changes

- The token field is replaced by a login form (email, password) in Portuguese.
- The form calls Cognito `InitiateAuth` with `USER_PASSWORD_AUTH` on the `laudo-web` client, using plain `fetch`
  (no Amplify). After login the page shows the question form.
- The ID token is kept in React state only, so a reload means logging in again.
- The client id comes from `frontend/.env.local` (`VITE_CLIENT_ID`).

## Out of scope

- Logout, token refresh, first-login password change, forgot password, hosting.

## Outcome

- A wrong password showed "E-mail ou senha incorretos."; the correct one showed the question form.
- After logging in, a question returned the answer with citations, with no token pasted.
