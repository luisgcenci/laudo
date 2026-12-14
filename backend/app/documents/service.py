import os
from functools import cache

import boto3

BUCKET = os.environ["LAUDO_DOCS_BUCKET"]
KB_ID = os.environ["LAUDO_KB_ID"]
DATA_SOURCE_ID = os.environ["LAUDO_DATA_SOURCE_ID"]
# Exists while a batch waits to be indexed: written by POST /documents/sync, removed when the job starts.
FLAG = "flags/sync-wanted"
# Storage cap for the whole bucket (originals and page copies), to keep the S3 cost known.
MAX_BYTES = 10 * 1024**3

# The S3 client, given to the routes with Depends (docs/adr/0019); made once, on first use.
@cache
def s3():
    return boto3.client("s3")


# Bedrock's control plane, for the ingestion jobs (the runtime client in ask/ only queries).
@cache
def bedrock_agent():
    return boto3.client("bedrock-agent")


# Everything in the bucket: originals, pages/ and split-done/ markers. One request returns up to 1000 objects and
# pages/ holds more, so the paginator keeps asking until S3 says there's nothing left.
def all_objects(client):
    pages = client.get_paginator("list_objects_v2").paginate(Bucket=BUCKET)
    return [obj for page in pages for obj in page.get("Contents", [])]


# Dad's files (the top level) with their status, the storage used, and whether an ingestion job is running or wanted.
def list_documents(client, agent):
    objects = all_objects(client)
    modified = {obj["Key"]: obj["LastModified"] for obj in objects}
    syncing, synced_at = sync_state(agent)
    # Also while a batch waits for its last split, so uploads stay blocked until the job has started.
    syncing = syncing or FLAG in modified
    documents = [
        {"name": key, "status": status(time, modified.get(f"split-done/{key}.done"), synced_at)}
        for key, time in modified.items()
        if "/" not in key
    ]
    used = sum(obj["Size"] for obj in objects)
    return {"documents": documents, "used_bytes": used, "max_bytes": MAX_BYTES, "syncing": syncing}


# Is a job running now, and when did the last successful one start?
def sync_state(agent):
    # The 10 latest jobs, newest first: enough to find a running one and the last that completed.
    jobs = agent.list_ingestion_jobs(
        knowledgeBaseId=KB_ID,
        dataSourceId=DATA_SOURCE_ID,
        sortBy={"attribute": "STARTED_AT", "order": "DESCENDING"},
        maxResults=10,
    )["ingestionJobSummaries"]
    syncing = any(job["status"] in ("STARTING", "IN_PROGRESS") for job in jobs)
    synced_at = next((job["startedAt"] for job in jobs if job["status"] == "COMPLETE"), None)
    # S3 times are whole seconds, so compare at that precision. The split that ends last starts the job right after its
    # marker, usually within the same second: same second counts as before the job (ready). No marker can be written
    # after a job starts, since uploads are refused while it runs.
    if synced_at:
        synced_at = synced_at.replace(microsecond=0)
    return syncing, synced_at


# processing: not split yet, or still splitting (no marker newer than the file). pending: split after the last
# completed job started, so that job didn't see it. ready: indexed. See docs/adr/0023.
def status(uploaded, split_done, synced_at):
    if split_done is None or split_done < uploaded:
        return "processing"
    if synced_at is None or split_done > synced_at:
        return "pending"
    return "ready"


# After a batch's uploads (POST /documents/sync): ask for a sync, and start it now if the batch is already split.
# The flag is written before the check, so a split that ends meanwhile sees it.
def request_sync(client, agent):
    client.put_object(Bucket=BUCKET, Key=FLAG, Body=b"")
    sync_if_ready(client, agent)


# Starts the ingestion job if a sync is wanted and no file is still being split, then clears the flag. Also called by
# laudo-split after each marker, so the split that ends last starts it. Ingestion is incremental: the job indexes
# whatever changed under pages/ since the last one.
def sync_if_ready(client, agent):
    if "Contents" not in client.list_objects_v2(Bucket=BUCKET, Prefix=FLAG):
        return
    if any(doc["status"] == "processing" for doc in list_documents(client, agent)["documents"]):
        return
    try:
        agent.start_ingestion_job(knowledgeBaseId=KB_ID, dataSourceId=DATA_SOURCE_ID)
    except agent.exceptions.ConflictException:
        # Two splits ending at the same moment both get here; the other one already started it.
        pass
    client.delete_object(Bucket=BUCKET, Key=FLAG)


# Raised for a name that isn't a top-level .pdf; app/main.py turns it into a 400.
class NotPdf(Exception):
    pass


# Raised when the batch doesn't fit under MAX_BYTES; app/main.py turns it into a 413.
class NoSpace(Exception):
    pass


# Raised when a file is still being split or a job runs; app/main.py turns it into a 409. One batch at a time, so the
# next one starts from a settled state.
class Busy(Exception):
    pass


# A presigned S3 POST per file. The batch is checked as a whole first: one bad file means no forms at all.
def upload_forms(files, client, agent):
    for file in files:
        # Only the two suffixes the split trigger fires on (an "x.Pdf" would never be split). No "/": it must land at
        # the top level, not under pages/ or another prefix.
        if not file.name.endswith((".pdf", ".PDF")) or "/" in file.name:
            raise NotPdf()
    # The same listing as GET /documents: statuses, job running and storage used in one go.
    current = list_documents(client, agent)
    if current["syncing"] or any(doc["status"] == "processing" for doc in current["documents"]):
        raise Busy()
    if current["used_bytes"] + sum(file.size for file in files) > MAX_BYTES:
        raise NoSpace()
    return {"forms": [{"name": file.name, **form(file.name, file.size, client)} for file in files]}


# A form the browser posts the file with, straight to S3 (API Gateway takes at most 10 MB, so the file can't go
# through the Lambda). Signed with this Lambda's role, valid 5 minutes. S3 itself refuses the upload unless it is
# exactly `size` bytes with Content-Type application/pdf, so it can't be bigger than what was checked here.
# A file with the same name is replaced.
def form(name, size, client):
    return client.generate_presigned_post(
        Bucket=BUCKET,
        Key=name,
        Fields={"Content-Type": "application/pdf"},
        Conditions=[{"Content-Type": "application/pdf"}, ["content-length-range", size, size]],
        ExpiresIn=300,
    )


def document_url(name, client):
    # A link to the file signed with this Lambda's role; anyone holding it can download for 5 minutes.
    url = client.generate_presigned_url("get_object", Params={"Bucket": BUCKET, "Key": name}, ExpiresIn=300)
    return {"url": url}
