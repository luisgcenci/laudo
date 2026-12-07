from fastapi import FastAPI
from mangum import Mangum

from app.ask.router import router as ask_router
from app.conversations.router import router as conversations_router
from app.documents.router import router as documents_router

app = FastAPI()
app.include_router(ask_router)
app.include_router(conversations_router)
app.include_router(documents_router)

# Lambda entry point: Mangum turns the API Gateway event into a normal HTTP request for app.
handler = Mangum(app)
