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
