## RENAMED Requirements

- FROM: `### Requirement: Browser calls from the local web app`
- TO: `### Requirement: Browser calls from the web app`

## MODIFIED Requirements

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
