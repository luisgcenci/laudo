from pydantic import BaseModel


# One earlier question and its answer, from the conversation so far.
class Turn(BaseModel):
    question: str
    answer: str


# The request body. FastAPI returns 422 if "question" is missing, or a turn in "history" is incomplete.
class AskRequest(BaseModel):
    question: str
    history: list[Turn] = []
    # Missing on the first question; then the id the previous answer returned.
    conversation_id: str | None = None
