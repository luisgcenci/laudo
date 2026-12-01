## MODIFIED Requirements

### Requirement: Ask a question and see its sources
The web app SHALL send the question to `POST /ask` with the ID token from the login in the `Authorization` header
when the user presses Enter or the arrow button, and show the answer followed by its sources as links, one per
distinct file and page, written `file, p. X`. A citation without a page SHALL show `p. ?`. Excerpts SHALL NOT be shown.
Shift+Enter SHALL add a new line instead of sending.

#### Scenario: Question covered by the files
- **WHEN** the logged-in user types a question covered by the files and presses Enter
- **THEN** the app shows the Portuguese answer and a link for each cited file and page

#### Scenario: Same page cited twice
- **WHEN** two citations have the same file and page
- **THEN** the app shows one link for them

#### Scenario: New line in the question
- **WHEN** the user presses Shift+Enter in the question box
- **THEN** a new line is added and nothing is sent

#### Scenario: Question not covered by the files
- **WHEN** the API answers "Não encontrado nos seus arquivos."
- **THEN** the app shows that text and no links

#### Scenario: Waiting for the answer
- **WHEN** the question has been sent and no answer has arrived yet
- **THEN** the app shows "Buscando nos seus arquivos..." and the arrow button is disabled

## ADDED Requirements

### Requirement: Open a source from the chat
Clicking a source link SHALL call `GET /documents/<file>` with the ID token and show the file in the same viewer as
the "Dados" page, on top of the chat, at the cited page. Closing the viewer SHALL show the chat with the same answer.

#### Scenario: Open a cited page
- **WHEN** the user clicks `Unidade 1.pdf, p. 3` under an answer
- **THEN** a viewer inside the app shows `Unidade 1.pdf` at page 3

#### Scenario: Close the viewer
- **WHEN** the user closes the viewer
- **THEN** the chat shows the same question's answer and links
