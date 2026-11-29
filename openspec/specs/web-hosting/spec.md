# web-hosting Specification

## Purpose
Serve the built web app over HTTPS from CloudFront, with the S3 bucket behind it kept private.

## Requirements

### Requirement: Page served over HTTPS from CloudFront
The built web app SHALL be served over HTTPS from a CloudFront distribution in front of the private S3 bucket
`laudo-web-<account id>`. Only CloudFront SHALL be able to read the bucket.

#### Scenario: Open the page
- **WHEN** the user opens the CloudFront URL in a browser
- **THEN** the login form is shown

#### Scenario: Bucket read directly
- **WHEN** anyone requests a file straight from the S3 bucket URL
- **THEN** S3 answers 403

### Requirement: New build visible right after deploy
CloudFront SHALL NOT cache `index.html`, and SHALL cache the hashed files under `/assets/`.

#### Scenario: Reload after deploy
- **WHEN** a new build is synced to the bucket and the page is reloaded
- **THEN** the new build is shown, with no invalidation
