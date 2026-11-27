## Why

The eval script couldn't call Bedrock from the terminal: no AWS credentials were set up locally.

## What Changes

- IAM Identity Center (SSO, organization instance) in eu-central-1, instead of IAM user access keys: credentials are
  short-lived and nothing long-lived sits on disk, which matters for an account holding private documents.
- Permission set `laudo-eval`, Bedrock only: `bedrock:Retrieve` on the KB, `bedrock:RetrieveAndGenerate` (`*`, no resource
  type), `bedrock:InvokeModel` + `bedrock:GetInferenceProfile` on the Haiku 4.5 EU inference profile and its EU foundation models.
- CLI profile `laudo` (SSO, eu-central-1). Log in with `aws sso login --profile laudo`.
- No code in the repo. Out of scope: credentials for CI or deployed services, Terraform.

## Outcome

- The AWS CLI had to be upgraded from v2.4 first.
- `aws sts get-caller-identity --profile laudo` and one `retrieve-and-generate` call both succeeded.
