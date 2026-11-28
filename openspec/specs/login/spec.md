# login Specification

## Purpose
Only users created in the console can log in to laudo, with email and password, through the `laudo` Cognito user pool.

## Requirements

### Requirement: Only created users can log in
The `laudo` user pool SHALL NOT allow self sign-up. Users SHALL be created by hand in the AWS console,
with their email as the username.

#### Scenario: Someone tries to sign up
- **WHEN** anyone calls sign-up on the `laudo-web` client
- **THEN** Cognito refuses it

### Requirement: Log in with email and password
The `laudo-web` app client SHALL return tokens for a created user's email and password via `USER_PASSWORD_AUTH`.

#### Scenario: Get a token from the CLI
- **WHEN** a created user runs `aws cognito-idp initiate-auth --auth-flow USER_PASSWORD_AUTH` with their email and password
- **THEN** the response contains an ID token

#### Scenario: Wrong password
- **WHEN** the password is wrong
- **THEN** no token is returned
