from fastapi import APIRouter
from pydantic import BaseModel

from app.ask import service

router = APIRouter()


# One earlier question and its answer, from the conversation so far.
class Turn(BaseModel):
    question: str
    answer: str


# The request body. FastAPI returns 422 if "question" is missing, or a turn in "history" is incomplete.
class AskRequest(BaseModel):
    question: str
    history: list[Turn] = []


@router.post("/ask")
def ask(request: AskRequest):
    return service.ask(request.question, request.history)
