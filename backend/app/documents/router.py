from fastapi import APIRouter, Depends

from app.documents import service
from app.documents.schemas import UploadRequest

router = APIRouter()


@router.get("/documents")
def list_documents(client=Depends(service.s3)):
    return service.list_documents(client)


@router.post("/documents/upload")
def upload_form(request: UploadRequest, client=Depends(service.s3)):
    return service.upload_form(request.name, request.size, client)


@router.get("/documents/{name}")
def document_url(name: str, client=Depends(service.s3)):
    return service.document_url(name, client)
