## ADDED Requirements

### Requirement: Start a new conversation
The ask page SHALL show a "Nova conversa" button above the question input when the conversation has at least one turn. Clicking it SHALL empty the conversation, so the next question is sent with an empty `history`. The button SHALL be disabled while an answer is loading.

#### Scenario: Start over
- **WHEN** the conversation has turns and the user clicks "Nova conversa"
- **THEN** the turns disappear, the button hides, and the next question is sent with `history: []`

#### Scenario: Answer loading
- **WHEN** a question is waiting for its answer
- **THEN** "Nova conversa" is disabled

#### Scenario: Empty conversation
- **WHEN** there are no turns yet
- **THEN** the button is not shown
