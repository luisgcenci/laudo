## MODIFIED Requirements

### Requirement: Switch between light and dark
The web app SHALL show a "Claro | Escuro" pill with sun and moon icons at the bottom of the left sidebar after login. The login page SHALL
follow the computer's color setting. A choice made with the switch SHALL be remembered in that browser.

#### Scenario: Switch to dark
- **WHEN** the page is light and the user picks "Escuro" in the sidebar
- **THEN** the page turns dark and "Escuro" is selected

#### Scenario: Choice is remembered
- **WHEN** the user picked dark and reloads the page
- **THEN** the page is still dark
