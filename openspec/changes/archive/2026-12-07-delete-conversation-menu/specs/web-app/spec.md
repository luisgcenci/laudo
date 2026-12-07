## ADDED Requirements

### Requirement: Delete a conversation from the sidebar
Each conversation in the sidebar SHALL have a "⋯" menu, shown on hover and always on the open conversation, with an "Apagar" item. "Apagar" SHALL ask for confirmation ("Apagar conversa?", "Isso não pode ser desfeito.", "Cancelar" / "Apagar"). Confirming SHALL call `DELETE /conversations/{id}` and remove it from the list; if it was open, the chat SHALL be empty, as after "Nova conversa". The menu SHALL be disabled while an answer is loading.

#### Scenario: Delete another conversation
- **WHEN** the user opens the "⋯" menu of a conversation that isn't open, clicks "Apagar" and confirms
- **THEN** it disappears from the list and the open chat stays as it was

#### Scenario: Delete the open conversation
- **WHEN** the user deletes the conversation shown in the chat
- **THEN** it disappears from the list and the chat is empty

#### Scenario: Cancel
- **WHEN** the user clicks "Apagar" and then "Cancelar"
- **THEN** nothing is deleted

#### Scenario: Menu button
- **WHEN** the user clicks "⋯" on a conversation
- **THEN** the menu opens and the conversation is not opened
