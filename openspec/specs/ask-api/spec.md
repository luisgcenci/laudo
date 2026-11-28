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
