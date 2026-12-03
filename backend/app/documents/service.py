import os
from functools import cache

import boto3

BUCKET = os.environ["LAUDO_DOCS_BUCKET"]

# The S3 client, given to the routes with Depends (docs/adr/0019); made once, on first use.
@cache
def s3():
    return boto3.client("s3")


def list_documents(client):
    # Only the top level: Delimiter leaves out the page copies under pages/. One call returns up to 1000
    # objects; the top level has about 10.
    response = client.list_objects_v2(Bucket=BUCKET, Delimiter="/")
    return {"documents": [{"name": obj["Key"]} for obj in response.get("Contents", [])]}


def document_url(name, client):
    # A link to the file signed with this Lambda's role; anyone holding it can download for 5 minutes.
    url = client.generate_presigned_url("get_object", Params={"Bucket": BUCKET, "Key": name}, ExpiresIn=300)
    return {"url": url}
