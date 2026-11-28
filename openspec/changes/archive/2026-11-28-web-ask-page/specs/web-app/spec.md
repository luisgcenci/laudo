## ADDED Requirements

### Requirement: Ask a question and see its sources
The web app SHALL send the question to `POST /ask` with the pasted ID token in the `Authorization` header, and show
the answer followed by each citation as `file, p. X` with its excerpt. A citation without a page SHALL show `p. ?`.

#### Scenario: Question covered by the files
- **WHEN** the user pastes a valid ID token and asks a question covered by the files
- **THEN** the app shows the Portuguese answer and its numbered citations

#### Scenario: Question not covered by the files
- **WHEN** the API answers "Não encontrado nos seus arquivos."
- **THEN** the app shows that text and no citations

#### Scenario: Waiting for the answer
- **WHEN** the question has been sent and no answer has arrived yet
- **THEN** the app shows "Buscando nos seus arquivos..." and the ask button is disabled
