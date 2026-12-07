## ADDED Requirements

### Requirement: Browser uploads allowed
The documents bucket SHALL allow cross-origin `POST` from `http://localhost:5173` and the CloudFront address of the
web app, so the page can upload with the form from `POST /documents/upload`. It SHALL stay private.

#### Scenario: Upload from the web app
- **WHEN** the web app posts a PDF with a form from `POST /documents/upload`
- **THEN** the browser doesn't block the request for CORS

#### Scenario: Still private
- **WHEN** anyone requests a file straight from the bucket URL without credentials
- **THEN** S3 answers 403
