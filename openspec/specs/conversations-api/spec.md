# conversations-api Specification

## Purpose
Let the logged-in user find and reopen their saved conversations.

## Requirements
### Requirement: List my conversations
`GET /conversations` SHALL return `{"conversations": [{"id": ..., "title": ..., "updated_at": ...}]}` with the conversations whose `user` is the `sub` of the caller's ID token, the one with the latest message first, and no others.

#### Scenario: Two conversations
- **WHEN** the caller has started two conversations
- **THEN** both are listed, the newer first, each with the title from its first question

#### Scenario: Follow-up in an older conversation
- **WHEN** the caller asks a follow-up in the older of the two
- **THEN** that one is listed first

#### Scenario: No conversations
- **WHEN** the caller has none
- **THEN** the response is `{"conversations": []}`

### Requirement: Open my conversation
`GET /conversations/{id}` SHALL return `{"id": ..., "title": ..., "turns": [{"question": ..., "answer": ..., "citations": [...]}]}` with the turns oldest first, when the conversation's `user` is the `sub` of the caller's ID token. Otherwise, including an id that doesn't exist, it SHALL answer 404.

#### Scenario: Own conversation
- **WHEN** the caller opens a conversation they started with two questions
- **THEN** the response has its title and both turns in order, each with its citations

#### Scenario: Someone else's or unknown conversation
- **WHEN** the caller opens an id that belongs to another user, or that doesn't exist
- **THEN** the response is 404

### Requirement: Delete my conversation
`DELETE /conversations/{id}` SHALL delete the conversation's META item and all its turns and answer 204, when the conversation's `user` is the `sub` of the caller's ID token. Otherwise, including an id that doesn't exist, it SHALL answer 404 and delete nothing.

#### Scenario: Own conversation
- **WHEN** the caller deletes a conversation they started
- **THEN** the response is 204, `GET /conversations/{id}` answers 404, and it's no longer in `GET /conversations`

#### Scenario: Someone else's conversation
- **WHEN** the caller deletes an id that belongs to another user, or that doesn't exist
- **THEN** the response is 404 and nothing is deleted
