## Why

The ask API must require login before it exists, because it returns excerpts from private files and spends Bedrock
budget. This change sets up the login; the API comes next and uses it.

## What Changes

- Cognito user pool `laudo` (eu-central-1) in Terraform, in a new `infra/cognito.tf`: email is the username, no
  self sign-up (only users we create can log in), default password policy.
- App client `laudo-web` with no secret, allowing email + password login (`USER_PASSWORD_AUTH`) so we can get a token
  from the CLI before there's a frontend.
- Users are created by hand in the AWS console, not in Terraform.
- `laudo-infra` gets the Cognito permissions to manage the pool and its client (not its users).
- Out of scope: API Gateway, the web login page (hosted UI), MFA, password reset emails.

## Outcome

- `terraform apply` created the `laudo` pool and `laudo-web` client; the user was created in the console.
- `initiate-auth` returned `NEW_PASSWORD_REQUIRED`; after `respond-to-auth-challenge` it returned tokens.
- The Lambda config moved from `infra/main.tf` to `infra/lambda.tf` (no behavior change).
