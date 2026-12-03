from fastapi import APIRouter, Depends

from app.documents import service

router = APIRouter()


@router.get("/documents")
def list_documents(client=Depends(service.s3)):
    return service.list_documents(client)


@router.get("/documents/{name}")
def document_url(name: str, client=Depends(service.s3)):
    return service.document_url(name, client)
