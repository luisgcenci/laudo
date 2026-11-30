from fastapi import APIRouter

from app.documents import service

router = APIRouter()


@router.get("/documents")
def list_documents():
    return service.list_documents()


@router.get("/documents/{name}")
def document_url(name: str):
    return service.document_url(name)
