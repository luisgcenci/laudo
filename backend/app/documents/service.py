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


def document_url(name, client):
    # A link to the file signed with this Lambda's role; anyone holding it can download for 5 minutes.
    url = client.generate_presigned_url("get_object", Params={"Bucket": BUCKET, "Key": name}, ExpiresIn=300)
    return {"url": url}
