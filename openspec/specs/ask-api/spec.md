# ask-api Specification

## Purpose
Ask a question over HTTPS: `POST /ask` on the `laudo` HTTP API, only with a valid ID token from the `laudo` Cognito pool.

## Requirements

### Requirement: Ask over HTTPS with login
The `laudo` HTTP API SHALL pass every `GET` and `POST` request with a valid ID token from the `laudo-web` client to the
`laudo-api` Lambda, whatever the path, and return its response. CORS preflight (`OPTIONS`) requests SHALL be answered by
the API itself, without a token.

#### Scenario: Logged-in request
- **WHEN** the user runs `curl -X POST <api-url>/ask -H "Authorization: <IdToken>" -d '{"question": "..."}'`
- **THEN** the response is 200 with `{"answer": ..., "citations": [...]}`

#### Scenario: No token
- **WHEN** the request has no `Authorization` header or an invalid token
- **THEN** the response is 401 and `laudo-api` is not called

#### Scenario: Unknown path
- **WHEN** a request with a valid ID token goes to a path the app has no route for
- **THEN** the response is 404 from the app

#### Scenario: Preflight from the web app
- **WHEN** the browser sends the `OPTIONS` preflight for `POST /ask` from an allowed origin, without a token
- **THEN** the response is 2xx with the CORS headers, and the page's `POST /ask` goes through

### Requirement: Browser calls from the web app
The `laudo` HTTP API SHALL allow cross-origin `GET` and `POST` requests with the `authorization` and `content-type`
headers from `http://localhost:5173` and from the CloudFront page URL only.

#### Scenario: Request from the local web app
- **WHEN** the web app on `http://localhost:5173` sends `POST /ask` with a valid ID token
- **THEN** the browser accepts the response and the app can read it

#### Scenario: Request from the hosted web app
- **WHEN** the web app on the CloudFront URL sends `POST /ask` with a valid ID token
- **THEN** the browser accepts the response and the app can read it

#### Scenario: Request from another site
- **WHEN** a page on any other origin calls `POST /ask`
- **THEN** the response has no CORS headers for it and the browser blocks it
