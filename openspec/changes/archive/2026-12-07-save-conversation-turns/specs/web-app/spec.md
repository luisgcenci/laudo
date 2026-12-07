## ADDED Requirements

### Requirement: Keep the conversation id
The ask page SHALL send the `conversation_id` returned by the last answer with the next question, and "Nova conversa" SHALL clear it, so the next question starts a new saved conversation.

#### Scenario: Same conversation
- **WHEN** the user asks a second question in the chat
- **THEN** the request has the `conversation_id` from the first answer

#### Scenario: New conversation
- **WHEN** the user clicks "Nova conversa" and asks a question
- **THEN** the request has no `conversation_id`
