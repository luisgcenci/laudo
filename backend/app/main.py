from fastapi import FastAPI
from fastapi.responses import JSONResponse
from mangum import Mangum

from app.ask.router import router as ask_router
from app.conversations.router import router as conversations_router
from app.conversations.service import ConversationNotFound
from app.documents.router import router as documents_router
from app.documents.service import Busy, NoSpace, NotPdf, SyncRunning

app = FastAPI()
app.include_router(ask_router)
app.include_router(conversations_router)
app.include_router(documents_router)


# The services raise their own errors; here they become HTTP answers, so services don't depend on FastAPI.
@app.exception_handler(ConversationNotFound)
def conversation_not_found(request, exc):
    return JSONResponse(status_code=404, content={"detail": "Conversation not found."})


@app.exception_handler(NotPdf)
def not_pdf(request, exc):
    return JSONResponse(status_code=400, content={"detail": "Only .pdf or .PDF files, at the top level."})


@app.exception_handler(NoSpace)
def no_space(request, exc):
    return JSONResponse(status_code=413, content={"detail": "Not enough space left."})


@app.exception_handler(Busy)
def busy(request, exc):
    return JSONResponse(status_code=409, content={"detail": "Files are still being processed or indexed."})


@app.exception_handler(SyncRunning)
def sync_running(request, exc):
    return JSONResponse(status_code=409, content={"detail": "An ingestion job is already running."})

# Lambda entry point: Mangum turns the API Gateway event into a normal HTTP request for app.
handler = Mangum(app)
