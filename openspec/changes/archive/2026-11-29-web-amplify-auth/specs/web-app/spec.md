## MODIFIED Requirements

### Requirement: Log in with email and password
The web app SHALL show a Portuguese login form and log in with Cognito `USER_PASSWORD_AUTH` on the `laudo-web`
client through Amplify Auth. The session SHALL be kept in the browser, and the ID token sent to `/ask` SHALL be
refreshed when it has expired.

#### Scenario: Correct password
- **WHEN** a created user enters their email and password
- **THEN** the login form is replaced by the question form

#### Scenario: Wrong password
- **WHEN** the password is wrong
- **THEN** the app shows "E-mail ou senha incorretos." and stays on the login form

#### Scenario: Page reload
- **WHEN** a logged-in user reloads the page
- **THEN** the question form is shown without logging in again

#### Scenario: Expired ID token
- **WHEN** the user asks a question more than an hour after logging in
- **THEN** the app sends a refreshed ID token and gets the answer
