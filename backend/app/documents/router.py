from fastapi import APIRouter, Depends

from app.documents import service
from app.documents.schemas import UploadRequest

router = APIRouter()


@router.get("/documents")
def list_documents(client=Depends(service.s3), agent=Depends(service.bedrock_agent)):
    return service.list_documents(client, agent)


@router.post("/documents/upload")
def upload_forms(request: UploadRequest, client=Depends(service.s3), agent=Depends(service.bedrock_agent)):
    return service.upload_forms(request.files, client, agent)


# 202: the job runs on in Bedrock; GET /documents shows "syncing" until it ends.
@router.post("/documents/sync", status_code=202)
def start_sync(agent=Depends(service.bedrock_agent)):
    service.start_sync(agent)


@router.get("/documents/{name}")
def document_url(name: str, client=Depends(service.s3)):
    return service.document_url(name, client)
