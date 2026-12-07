## ADDED Requirements

### Requirement: Open my conversation
`GET /conversations/{id}` SHALL return `{"id": ..., "title": ..., "turns": [{"question": ..., "answer": ..., "citations": [...]}]}` with the turns oldest first, when the conversation's `user` is the `sub` of the caller's ID token. Otherwise, including an id that doesn't exist, it SHALL answer 404.

#### Scenario: Own conversation
- **WHEN** the caller opens a conversation they started with two questions
- **THEN** the response has its title and both turns in order, each with its citations

#### Scenario: Someone else's or unknown conversation
- **WHEN** the caller opens an id that belongs to another user, or that doesn't exist
- **THEN** the response is 404
