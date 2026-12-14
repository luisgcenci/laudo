from pydantic import BaseModel


# One file of an upload batch. FastAPI returns 422 if a field is missing or size isn't a number.
class UploadFile(BaseModel):
    name: str
    # In bytes; the form only lets S3 accept a file of exactly this size.
    size: int


# The request body for the upload forms: the whole batch.
class UploadRequest(BaseModel):
    files: list[UploadFile]
