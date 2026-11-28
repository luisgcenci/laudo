## 1. Cognito login

- [x] 1.1 Extend `laudo-infra` with Cognito permissions
- [x] 1.2 `infra/cognito.tf`: user pool and app client
- [x] 1.3 `terraform apply` and create a user in the console
- [x] 1.4 Get a token with `aws cognito-idp initiate-auth`; on first login, answer the `NEW_PASSWORD_REQUIRED`
  challenge with `respond-to-auth-challenge` to replace the temporary password
