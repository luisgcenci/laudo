## Why

Browsers block a page from reading a response from another origin unless the API allows it. The ask API has no
CORS, so a web page on the laptop can't call it.

## What Changes

- `infra/api.tf`: CORS on the `laudo` HTTP API, allowing only `http://localhost:5173`, `POST`, and the
  `authorization` and `content-type` headers.

## Out of scope

- The web page itself (next change), the hosted origin (comes with hosting).

## Outcome

- `terraform apply` added CORS to the `laudo` HTTP API.
- An `OPTIONS` preflight with `Origin: http://localhost:5173` returned 204 with `access-control-allow-origin: http://localhost:5173`.
