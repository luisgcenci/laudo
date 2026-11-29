## ADDED Requirements

### Requirement: Log out from the user menu
The web app SHALL show the logged-in user's email at the bottom of the sidebar. Clicking it SHALL open a menu with
"Sair", which ends the session in the browser and shows the login.

#### Scenario: Log out
- **WHEN** the user opens the user menu and clicks "Sair"
- **THEN** the login form is shown

#### Scenario: Reload after logout
- **WHEN** the user logged out and reloads the page
- **THEN** the login form is still shown
