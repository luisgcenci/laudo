## ADDED Requirements

### Requirement: New build visible right after deploy
CloudFront SHALL NOT cache `index.html`, and SHALL cache the hashed files under `/assets/`.

#### Scenario: Reload after deploy
- **WHEN** a new build is synced to the bucket and the page is reloaded
- **THEN** the new build is shown, with no invalidation
