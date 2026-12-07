from pydantic import BaseModel


# The request body. FastAPI returns 422 if "question" is missing.
class AskRequest(BaseModel):
    question: str
    # Missing on the first question; then the id the previous answer returned.
    conversation_id: str | None = None
