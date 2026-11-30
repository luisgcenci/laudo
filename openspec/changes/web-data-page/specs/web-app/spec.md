## ADDED Requirements

### Requirement: Switch between Home and Dados
The web app SHALL show "Home" and "Dados" links at the top of the left sidebar after login, with the open one
highlighted. "Home" SHALL show the chat and SHALL be open after login. "Dados" SHALL show the files page.

#### Scenario: Open Dados
- **WHEN** the logged-in user clicks "Dados" in the sidebar
- **THEN** the main area shows the files page and "Dados" is highlighted

#### Scenario: Back to the chat
- **WHEN** the user is on "Dados" and clicks "Home"
- **THEN** the main area shows the chat again

### Requirement: See the files as icons
The "Dados" page SHALL call `GET /documents` with the ID token from the login in the `Authorization` header and show
each file as a file icon with its name below, in a grid. A file whose name ends in `.pdf` SHALL get a PDF icon, any
other file a plain file icon.

#### Scenario: Files in the bucket
- **WHEN** the user opens "Dados"
- **THEN** every file in the documents bucket is shown once, with its icon and name
