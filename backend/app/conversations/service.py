import uuid
from datetime import datetime, timezone

from app.conversations import repository

# The table, for routes of features that save turns: they take it from here, never from the repository (docs/adr/0019).
conversations_table = repository.conversations_table


# Saves one question and its answer, and returns the conversation's id.
def save_turn(table, user, conversation_id, question, answer, citations):
    # No id yet: this is the first question, so the conversation starts here.
    if not conversation_id:
        conversation_id = str(uuid.uuid4())
        repository.put_meta(table, conversation_id, question[:60], datetime.now(timezone.utc).isoformat(), user)
    # Numbered from what's saved, not from the history the client sent: a short history must not overwrite a turn.
    number = repository.count_turns(table, conversation_id) + 1
    repository.put_turn(table, conversation_id, number, question, answer, citations)
    return conversation_id
