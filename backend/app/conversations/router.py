from fastapi import APIRouter, Depends

from app.auth import current_user
from app.conversations import service

router = APIRouter()


@router.get("/conversations")
def list_conversations(user=Depends(current_user), table=Depends(service.conversations_table)):
    return {"conversations": service.list_conversations(table, user)}
