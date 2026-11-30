from fastapi import APIRouter
from pydantic import BaseModel

from app.ask import service

router = APIRouter()


# The request body. FastAPI returns 422 if "question" is missing.
class AskRequest(BaseModel):
    question: str


@router.post("/ask")
def ask(request: AskRequest):
    return service.ask(request.question)
