from pydantic import BaseModel


# The request body for an upload form. FastAPI returns 422 if a field is missing or size isn't a number.
class UploadRequest(BaseModel):
    name: str
    # In bytes; the form only lets S3 accept a file of exactly this size.
    size: int
