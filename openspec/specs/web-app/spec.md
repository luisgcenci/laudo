# web-app Specification

## Purpose
Log in and ask a question from a page on the laptop and see the answer with its citations (file, page, excerpt).

## Requirements

### Requirement: Log in with email and password
The web app SHALL show a Portuguese login form and log in with Cognito `USER_PASSWORD_AUTH` on the `laudo-web`
client. The ID token SHALL be kept in memory only.

#### Scenario: Correct password
- **WHEN** a created user enters their email and password
- **THEN** the login form is replaced by the question form

#### Scenario: Wrong password
- **WHEN** the password is wrong
- **THEN** the app shows "E-mail ou senha incorretos." and stays on the login form

#### Scenario: Page reload
- **WHEN** the user reloads the page
- **THEN** the login form is shown again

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
The web app SHALL show a light/dark switch in the top-right corner on the login and on the chat. The first visit
SHALL follow the computer's color setting, and a choice made with the switch SHALL be remembered in that browser.

#### Scenario: Switch to dark
- **WHEN** the page is light and the user clicks the moon button
- **THEN** the page turns dark and the button shows a sun

#### Scenario: Choice is remembered
- **WHEN** the user picked dark and reloads the page
- **THEN** the page is still dark
