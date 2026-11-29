## ADDED Requirements

### Requirement: Switch between light and dark
The web app SHALL show a light/dark switch in the top-right corner on the login and on the chat. The first visit
SHALL follow the computer's color setting, and a choice made with the switch SHALL be remembered in that browser.

#### Scenario: Switch to dark
- **WHEN** the page is light and the user clicks the moon button
- **THEN** the page turns dark and the button shows a sun

#### Scenario: Choice is remembered
- **WHEN** the user picked dark and reloads the page
- **THEN** the page is still dark
