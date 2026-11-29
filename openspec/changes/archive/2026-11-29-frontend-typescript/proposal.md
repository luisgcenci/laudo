## Why

The frontend is plain JavaScript, so a wrong field name in the API response (e.g. `citation.pages`) or a missing
prop only shows up as a blank page in the browser. TypeScript catches those before the page runs, and the rest of
my work is TypeScript already.

## What Changes

- Add `typescript`, `@types/react` and `@types/react-dom` as dev dependencies, plus a minimal `tsconfig.json`.
- Rename every frontend file to TypeScript: `main.tsx`, `App.tsx`, `components/AiChat.tsx`, `vite.config.ts`.
  `index.html` loads `/src/main.tsx`.
- Types for what's actually passed around: the `/ask` response (`answer`, `citations` with `file`, `page`,
  `excerpt`) and `AiChat`'s `token` prop.
- `build` becomes `tsc --noEmit && vite build`, so a type error stops the build (Vite alone doesn't type-check).
- ADR 0009 "Use TypeScript only in the frontend" (backend stays Python), added to `docs/adr/README.md` and its
  Current setup table.
- Same behavior, so no spec delta.

## Out of scope

- ESLint, strict extra rules beyond `strict: true`, shared types with the backend.

## Outcome

- Frontend is all `.ts`/`.tsx` with `strict: true`; `bun run build` type-checks first and passes.
- ADR 0009 accepted and added to `docs/adr/README.md`.
