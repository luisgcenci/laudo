## Why

The `laudo` profile can only call Bedrock, so it can't create the Lambda or the role the Lambda runs as.
Infra gets its own scoped permission set instead of an admin profile.

## What Changes

- New permission set `laudo-infra` in IAM Identity Center, assigned to the same user and account as `laudo-eval`.
- Lambda: create, update, get and delete functions named `laudo-*`.
- IAM: create, get and delete roles named `laudo-*`, manage their inline policies, and `iam:PassRole` on them to Lambda.
- CLI profile `laudo-infra` (SSO, eu-central-1). Log in with `aws sso login --profile laudo-infra`.
- Later changes extend `laudo-infra` with the permissions their service needs.
- No code in the repo.
- Out of scope: API Gateway and Cognito permissions, credentials for CI.

## Outcome

- `laudo-infra` created and assigned; profile added to `~/.aws/config` in the same style as `laudo`.
- `aws sts get-caller-identity --profile laudo-infra` succeeded.
