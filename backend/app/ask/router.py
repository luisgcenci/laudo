from fastapi import APIRouter, Depends

from app.ask import service
from app.ask.schemas import AskRequest

router = APIRouter()


@router.post("/ask")
def ask(request: AskRequest, client=Depends(service.bedrock_agent), runtime=Depends(service.bedrock_runtime)):
    return service.ask(request.question, request.history, client, runtime)
