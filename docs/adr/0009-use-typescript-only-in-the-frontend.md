# 0009. Use TypeScript only in the frontend

- Date: 2026-11-29
- Status: accepted

<!-- Status is one of: proposed | accepted | superseded by NNNN -->
<!-- Once accepted, never edit this file except to change Status to "superseded by NNNN". -->

## Context

The React frontend started in plain JavaScript, so a wrong API field or a missing prop only showed up as a blank page.

## Options considered

- Plain JavaScript: nothing to set up, but mistakes only show in the browser
- TypeScript in the frontend: types for the `/ask` response and props, checked on every build
- TypeScript everywhere, backend included: would mean rewriting the Python Lambda and evals for no gain

## Decision

The frontend is TypeScript only (`.ts`/`.tsx`, `strict: true`) and `bun run build` type-checks before building. The backend stays Python.

## Evidence

None, judgement call.
