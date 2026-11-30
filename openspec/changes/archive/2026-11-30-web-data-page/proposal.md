## Why

"I think what I would really love now is a data item in the navbar that when you click it shows all the data from the
s3 bucket." Not as columns, "just like an icon, just like pdfs are displayed in the computer". `GET /documents` now
lists the files; this change shows them in the web app.

## What Changes

- `Sidebar.tsx`: two Mantine `NavLink`s at the top, "Home" (house icon) and "Dados" (database icon). The active one
  is highlighted. The theme switch and user menu stay at the bottom.
- `Home.tsx`: keeps which page is open in a `useState` (`'home'` or `'dados'`) and shows `AiChat` or `Dados` in the
  main area. "Home" is open after login.
- New `src/components/Dados.tsx`: on open, calls `GET /documents` with the ID token (same as `AiChat` does for `/ask`)
  and shows a grid of files, each a large file icon with its name below, like a file explorer. PDFs get the PDF icon,
  other files a plain file icon.
- New env `VITE_DOCUMENTS_URL` (`terraform output documents_url`) in `frontend/.env.local`, listed in the README.

## Out of scope

- Opening a file on click (next change: `open-document`).
- A URL per page (reload goes back to Home), folders, search, sorting, upload, delete.
