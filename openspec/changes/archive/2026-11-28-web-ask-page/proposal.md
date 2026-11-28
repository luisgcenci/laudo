## Why

The ask API only works from the terminal and answers in raw JSON. A page on the laptop that sends the question and
shows the answer with its sources is the first piece of the web app. Until login exists, the ID token is pasted in
from the CLI.

## What Changes

- New `frontend/` folder: a React app (Vite, plain JavaScript) that runs with `bun run dev` on `http://localhost:5173`.
- One page with a token field, a question box and an ask button. It calls `POST /ask` and shows the answer, then each
  citation as `file, p. X` with its excerpt.
- The API URL comes from `frontend/.env.local`, which is already gitignored.
- UI text in Portuguese.

## Out of scope

- Login form, hosting, styling beyond readable, chat history, streaming answers.

## Outcome

- `bun run dev` serves the page on `http://localhost:5173`.
- With a pasted ID token, a covered question showed the answer and its numbered citation (`Unidade 1.pdf, p. 1`) with the excerpt.
