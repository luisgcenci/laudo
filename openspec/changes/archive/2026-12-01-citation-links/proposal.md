## Why

"Instead of the big block of the texts for the citations, I would just like links for the sources which are the
pdfs." Clicking one should open the PDF in the same viewer as "Dados", on top of the chat, "so when they close the
pdf viewer they're just back where they were."

## What Changes

- New `DocumentViewer.tsx`: the `Modal` + `iframe` from `Dados.tsx` and the call to `GET /documents/<name>`, moved
  out so both pages use the same viewer. `Dados.tsx` uses it, with no change in behavior.
- `AiChat.tsx`: under the answer, the citations become a short list of links, one per distinct file + page, written
  `Unidade 1.pdf, p. 3`. The excerpts are no longer shown. Clicking a link opens that file in the viewer on top of
  the chat, at the cited page (`#page=3` on the link, which the browser's PDF viewer follows). Closing it leaves the
  answer as it was. A citation without a page shows `p. ?` and opens at page 1.
- Citation `file` is already the object key in the documents bucket (same bucket, all keys at the top level), so no
  backend change.

## Out of scope

- Removing `excerpt` from the `/ask` response (the evals use it).
- Showing which sentence of the answer each source supports.
- Files inside folders in the bucket.
