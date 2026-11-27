## 1. Local AWS credentials

- [x] 1.1 Enable IAM Identity Center (organization instance) in eu-central-1
- [x] 1.2 Create a user and the `laudo-eval` permission set with the Bedrock-only inline policy
- [x] 1.3 Configure the `laudo` SSO profile (upgrade AWS CLI from v2.4)
- [x] 1.4 Check `aws sts get-caller-identity --profile laudo`
- [x] 1.5 Check one `aws bedrock-agent-runtime retrieve-and-generate` call against the KB
