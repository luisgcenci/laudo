# web-app Specification

## Purpose
Log in and ask a question from a page on the laptop and see the answer with its citations (file, page, excerpt).

## Requirements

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

### Requirement: Ask a question and see its sources
The web app SHALL send the question to `POST /ask` with the ID token from the login in the `Authorization` header
when the user presses Enter or the arrow button, and show the answer followed by each citation as `file, p. X`
with its excerpt. A citation without a page SHALL show `p. ?`. Shift+Enter SHALL add a new line instead of sending.

#### Scenario: Question covered by the files
- **WHEN** the logged-in user types a question covered by the files and presses Enter
- **THEN** the app shows the Portuguese answer and its numbered citations

#### Scenario: New line in the question
- **WHEN** the user presses Shift+Enter in the question box
- **THEN** a new line is added and nothing is sent

#### Scenario: Question not covered by the files
- **WHEN** the API answers "Não encontrado nos seus arquivos."
- **THEN** the app shows that text and no citations

#### Scenario: Waiting for the answer
- **WHEN** the question has been sent and no answer has arrived yet
- **THEN** the app shows "Buscando nos seus arquivos..." and the arrow button is disabled

### Requirement: Switch between light and dark
The web app SHALL show a "Claro | Escuro" pill with sun and moon icons at the bottom of the left sidebar after login. The login page SHALL
follow the computer's color setting. A choice made with the switch SHALL be remembered in that browser.

#### Scenario: Switch to dark
- **WHEN** the page is light and the user picks "Escuro" in the sidebar
- **THEN** the page turns dark and "Escuro" is selected

#### Scenario: Choice is remembered
- **WHEN** the user picked dark and reloads the page
- **THEN** the page is still dark

### Requirement: Log out from the user menu
The web app SHALL show the logged-in user's email at the bottom of the sidebar. Clicking it SHALL open a menu with
"Sair", which ends the session in the browser and shows the login.

#### Scenario: Log out
- **WHEN** the user opens the user menu and clicks "Sair"
- **THEN** the login form is shown

#### Scenario: Reload after logout
- **WHEN** the user logged out and reloads the page
- **THEN** the login form is still shown
