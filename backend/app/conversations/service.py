import uuid
from datetime import datetime, timezone

from app.conversations import repository

# The table, for routes of features that save turns: they take it from here, never from the repository (docs/adr/0019).
conversations_table = repository.conversations_table


# The earlier questions and answers, oldest first, for rewriting a follow-up (citations aren't needed for that).
def get_history(table, conversation_id):
    return [{"question": t["question"], "answer": t["answer"]} for t in repository.get_turns(table, conversation_id)]


# Saves one question and its answer as turn `number`, and returns the conversation's id.
def save_turn(table, user, conversation_id, number, question, answer, citations):
    # No id yet: this is the first question, so the conversation starts here.
    if not conversation_id:
        conversation_id = str(uuid.uuid4())
        repository.put_meta(table, conversation_id, question[:60], datetime.now(timezone.utc).isoformat(), user)
    repository.put_turn(table, conversation_id, number, question, answer, citations)
    return conversation_id
