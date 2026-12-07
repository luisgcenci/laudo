## Why

Dad should add PDFs himself from the Dados page, without the AWS CLI. The API already hands out an upload form
(`POST /documents/upload`); the page has no button to use it. Fourth of the upload steps; splitting and indexing the
uploaded file come next.

## What Changes

- `Dados.tsx`: an "Enviar PDF" button (Mantine `FileButton`, `accept="application/pdf"`, one file) next to the
  storage bar. On a chosen file:
  1. If a file with the same name is already listed, a confirmation like the one for deleting a conversation:
     "Substituir arquivo?" / "Já existe um arquivo <name>. Enviar este vai substituí-lo." with "Cancelar" and
     "Substituir". Cancel uploads nothing.
  2. `POST <VITE_DOCUMENTS_URL>/upload` with `{name, size}` and the ID token.
  3. Posts a `FormData` with the returned `fields` and the file (last) to `url`.
  4. Reloads the list and the storage bar (the existing `load`, moved out of the `useEffect` so it can be called again).
- While it runs the button shows Mantine's loader. A 413 shows "Não há espaço suficiente para este arquivo.", a 400
  "Apenas arquivos PDF.", anything else "Não foi possível enviar o arquivo.", in red under the bar.
- No new env var: the upload URL is `VITE_DOCUMENTS_URL + "/upload"`.

## Out of scope

- Splitting and indexing the upload (next changes); until then a new file is listed but not searchable.
- Several files at once, drag and drop, an upload progress bar, cancelling an upload, deleting files.

## Outcome

Build passes. The user tried it on `bun run dev` and found the first layout odd (a big button beside a nearly empty
bar), so in the same change the page got a header ("Dados" title, a smaller light "Enviar PDF" button with an upload
icon on the right) and the bar a minimum of 1% once anything is stored. The user approved the new layout. Deploying the
page (1.4) is left to the user.
