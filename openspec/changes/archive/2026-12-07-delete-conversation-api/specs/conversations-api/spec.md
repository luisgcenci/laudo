## ADDED Requirements

### Requirement: Delete my conversation
`DELETE /conversations/{id}` SHALL delete the conversation's META item and all its turns and answer 204, when the conversation's `user` is the `sub` of the caller's ID token. Otherwise, including an id that doesn't exist, it SHALL answer 404 and delete nothing.

#### Scenario: Own conversation
- **WHEN** the caller deletes a conversation they started
- **THEN** the response is 204, `GET /conversations/{id}` answers 404, and it's no longer in `GET /conversations`

#### Scenario: Someone else's conversation
- **WHEN** the caller deletes an id that belongs to another user, or that doesn't exist
- **THEN** the response is 404 and nothing is deleted
