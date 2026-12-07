import uuid
from datetime import datetime, timezone

from app.conversations import repository

# The table, for routes of features that save turns: they take it from here, never from the repository (docs/adr/0019).
conversations_table = repository.conversations_table


# Raised for a conversation that doesn't exist or isn't the caller's; app/main.py turns it into a 404.
class ConversationNotFound(Exception):
    pass


# The caller's conversation with its turns, oldest first. The same error for "missing" and "someone else's", so ids
# can't be probed.
def get_conversation(table, user, conversation_id):
    items = repository.get_conversation(table, conversation_id)
    if not items or items[0]["SK"] != "META" or items[0]["user"] != user:
        raise ConversationNotFound()
    return {
        "id": conversation_id,
        "title": items[0]["title"],
        "turns": [{"question": t["question"], "answer": t["answer"], "citations": t["citations"]} for t in items[1:]],
    }


# The earlier questions and answers, for rewriting a follow-up (citations aren't needed for that).
def get_history(table, user, conversation_id):
    turns = get_conversation(table, user, conversation_id)["turns"]
    return [{"question": t["question"], "answer": t["answer"]} for t in turns]


# Saves one question and its answer as turn `number`, and returns the conversation's id.
def save_turn(table, user, conversation_id, number, question, answer, citations):
    now = datetime.now(timezone.utc).isoformat()
    # No id yet: this is the first question, so the conversation starts here.
    if not conversation_id:
        conversation_id = str(uuid.uuid4())
        repository.put_meta(table, conversation_id, question[:60], now, user)
    repository.put_turn(table, conversation_id, number, question, answer, citations)
    # Moves the conversation to the top of the list (docs/adr/0021).
    repository.touch(table, conversation_id, now)
    return conversation_id


# The user's conversations for the sidebar, latest message first.
def list_conversations(table, user):
    return [
        {"id": item["PK"].removeprefix("CONV#"), "title": item["title"], "updated_at": item["updated_at"]}
        for item in repository.list_conversations(table, user)
    ]


# Deletes the caller's conversation for good (no undo).
def delete_conversation(table, user, conversation_id):
    # Only META is needed to know whose it is; nothing else can be deleted.
    meta = repository.get_meta(table, conversation_id)
    if not meta or meta["user"] != user:
        raise ConversationNotFound()
    repository.delete_conversation(table, conversation_id)
