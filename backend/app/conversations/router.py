from fastapi import APIRouter, Depends

from app.auth import current_user
from app.conversations import service

router = APIRouter()


@router.get("/conversations")
def list_conversations(user=Depends(current_user), table=Depends(service.conversations_table)):
    return {"conversations": service.list_conversations(table, user)}


@router.get("/conversations/{conversation_id}")
def get_conversation(conversation_id: str, user=Depends(current_user), table=Depends(service.conversations_table)):
    return service.get_conversation(table, user, conversation_id)


# 204: done, nothing to send back.
@router.delete("/conversations/{conversation_id}", status_code=204)
def delete_conversation(conversation_id: str, user=Depends(current_user), table=Depends(service.conversations_table)):
    service.delete_conversation(table, user, conversation_id)
