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
The web app SHALL send the question to `POST /ask` with the ID token from the login in the `Authorization` header,
and show the answer followed by each citation as `file, p. X` with its excerpt. A citation without a page SHALL
show `p. ?`.

#### Scenario: Question covered by the files
- **WHEN** the logged-in user asks a question covered by the files
- **THEN** the app shows the Portuguese answer and its numbered citations

#### Scenario: Question not covered by the files
- **WHEN** the API answers "Não encontrado nos seus arquivos."
- **THEN** the app shows that text and no citations

#### Scenario: Waiting for the answer
- **WHEN** the question has been sent and no answer has arrived yet
- **THEN** the app shows "Buscando nos seus arquivos..." and the ask button is disabled
