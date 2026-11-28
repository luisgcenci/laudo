# ask-api Specification

## Purpose
Ask a question over HTTPS: `POST /ask` on the `laudo` HTTP API, only with a valid ID token from the `laudo` Cognito pool.

## Requirements

### Requirement: Ask over HTTPS with login
`POST /ask` on the `laudo` HTTP API SHALL pass requests with a valid ID token from the `laudo-web` client to
`laudo-ask` and return its JSON response.

#### Scenario: Logged-in request
- **WHEN** the user runs `curl -X POST <api-url>/ask -H "Authorization: <IdToken>" -d '{"question": "..."}'`
- **THEN** the response is 200 with `{"answer": ..., "citations": [...]}`

#### Scenario: No token
- **WHEN** the request has no `Authorization` header or an invalid token
- **THEN** the response is 401 and `laudo-ask` is not called

### Requirement: Browser calls from the web app
The `laudo` HTTP API SHALL allow cross-origin `POST` requests with the `authorization` and `content-type` headers
from `http://localhost:5173` and from the CloudFront page URL only.

#### Scenario: Request from the local web app
- **WHEN** the web app on `http://localhost:5173` sends `POST /ask` with a valid ID token
- **THEN** the browser accepts the response and the app can read it

#### Scenario: Request from the hosted web app
- **WHEN** the web app on the CloudFront URL sends `POST /ask` with a valid ID token
- **THEN** the browser accepts the response and the app can read it

#### Scenario: Request from another site
- **WHEN** a page on any other origin calls `POST /ask`
- **THEN** the response has no CORS headers for it and the browser blocks it
