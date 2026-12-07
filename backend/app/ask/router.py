from fastapi import APIRouter, Depends

from app.ask import service
from app.ask.schemas import AskRequest
from app.auth import current_user
from app.conversations import service as conversations

router = APIRouter()


@router.post("/ask")
def ask(
    request: AskRequest,
    user=Depends(current_user),
    client=Depends(service.bedrock_agent),
    runtime=Depends(service.bedrock_runtime),
    table=Depends(conversations.conversations_table),
):
    return service.ask(request.question, request.history, request.conversation_id, user, client, runtime, table)
