# 0010. Use Amplify Auth for login in the web app

- Date: 2026-11-29
- Status: accepted

<!-- Status is one of: proposed | accepted | superseded by NNNN -->
<!-- Once accepted, never edit this file except to change Status to "superseded by NNNN". -->

## Context

Login was a hand-written `fetch` to Cognito with the ID token in React state, so a reload logged out and the token expired after an hour.

## Options considered

- Keep plain `fetch`, add our own localStorage + refresh-token code: no dependency, but token handling we'd have to get right ourselves
- Amplify Auth (`aws-amplify/auth`): stores the session and refreshes tokens; adds one dependency
- Cognito Hosted UI: redirect login with no form of ours, but more setup (domain, callback URLs) and a different look

## Decision

Use Amplify Auth only (`signIn`, `fetchAuthSession`) with `USER_PASSWORD_AUTH`; no Amplify UI or other Amplify categories.

## Evidence

None, judgement call.
