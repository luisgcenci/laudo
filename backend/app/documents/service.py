import os
from functools import cache

import boto3

BUCKET = os.environ["LAUDO_DOCS_BUCKET"]
# Storage cap for the whole bucket (originals and page copies), to keep the S3 cost known.
MAX_BYTES = 10 * 1024**3

# The S3 client, given to the routes with Depends (docs/adr/0019); made once, on first use.
@cache
def s3():
    return boto3.client("s3")


def list_documents(client):
    # Only the top level: Delimiter leaves out the page copies under pages/. One call returns up to 1000
    # objects; the top level has about 10.
    response = client.list_objects_v2(Bucket=BUCKET, Delimiter="/")
    documents = [{"name": obj["Key"]} for obj in response.get("Contents", [])]
    return {"documents": documents, "used_bytes": used_bytes(client), "max_bytes": MAX_BYTES}


def used_bytes(client):
    # Everything in the bucket, pages/ included. One request returns up to 1000 objects and pages/ holds more, so the
    # paginator keeps asking until S3 says there's nothing left.
    pages = client.get_paginator("list_objects_v2").paginate(Bucket=BUCKET)
    return sum(obj["Size"] for page in pages for obj in page.get("Contents", []))


# Raised for a name that isn't a top-level .pdf; app/main.py turns it into a 400.
class NotPdf(Exception):
    pass


# Raised when the file doesn't fit under MAX_BYTES; app/main.py turns it into a 413.
class NoSpace(Exception):
    pass


# A form the browser posts the file with, straight to S3 (API Gateway takes at most 10 MB, so the file can't go
# through the Lambda). Signed with this Lambda's role, valid 5 minutes. S3 itself refuses the upload unless it is
# exactly `size` bytes with Content-Type application/pdf, so it can't be bigger than what was checked here.
# A file with the same name is replaced.
def upload_form(name, size, client):
    # No "/": it must land at the top level, not under pages/ or another prefix.
    if not name.lower().endswith(".pdf") or "/" in name:
        raise NotPdf()
    if used_bytes(client) + size > MAX_BYTES:
        raise NoSpace()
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
