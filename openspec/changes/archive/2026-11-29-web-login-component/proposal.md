## Why

The login sits at the top of the page under a "laudo" title, and its code fills most of `App.tsx`. It should sit in
the middle of the screen without the title, and `App.tsx` should only decide which page to show.

## What Changes

- New `src/components/Login.tsx` with the email/password state, the Cognito call and the form. It calls
  `onLogin(idToken)` when the login works.
- The login card is centered vertically and horizontally (Mantine `Center` at full height). No "laudo" title.
- `App.tsx` keeps only the token: `Login` until there is one, then `AiChat`.
- Same behavior, so no spec delta.

## Out of scope

- Logo or other branding, logout.

## Outcome

- Login lives in `src/components/Login.tsx`, centered without a title; `App.tsx` only holds the token.
- `bun run build` passed and the login looked right on localhost.
