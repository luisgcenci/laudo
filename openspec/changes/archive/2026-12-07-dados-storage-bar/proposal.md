## Why

Storage is capped at 10 GB, and Dad has to see how much he has used and how much is left before he uploads anything.
`GET /documents` already returns `used_bytes` and `max_bytes`; the Dados page doesn't show them yet. Second of the
upload steps.

## What Changes

- `frontend/src/components/Dados.tsx`: keep `used_bytes` and `max_bytes` from the response it already fetches.
  Above the files, a Mantine `Progress` bar (used / max) and one line of text:
  "1,2 GB usados de 10 GB · 8,8 GB livres".
- A small `gb(bytes)` function in the same file: bytes ÷ 1024³, written the Brazilian way (`toLocaleString('pt-BR')`,
  up to 2 decimals), so small totals don't show as "0 GB".

## Out of scope

- Uploading (later changes), so the numbers only change after a reload for now.
- Colours or warnings when it's nearly full, a size per file.

## Outcome

Build passes; `gb()` gives "1,2", "10", "8,8" for the spec example. The user checked the bar and the line against
`GET /documents` and it matched.
