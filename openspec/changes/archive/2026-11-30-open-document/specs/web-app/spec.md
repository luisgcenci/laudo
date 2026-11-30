## ADDED Requirements

### Requirement: Open a file from Dados
Clicking a file on the "Dados" page SHALL call `GET /documents/<name>` with the ID token and show the returned link
in a viewer inside the app (a modal titled with the file name), using the browser's own PDF viewer. Closing the
viewer SHALL show the files again.

#### Scenario: Open a PDF
- **WHEN** the user clicks a PDF on "Dados"
- **THEN** a viewer inside the app shows the PDF

#### Scenario: Close the viewer
- **WHEN** the user closes the viewer
- **THEN** the files are shown again
