import os

import boto3

BUCKET = os.environ["LAUDO_DOCS_BUCKET"]

client = boto3.client("s3")


def list_documents():
    # One call returns up to 1000 objects; the bucket has about 10.
    response = client.list_objects_v2(Bucket=BUCKET)
    return {"documents": [{"name": obj["Key"]} for obj in response.get("Contents", [])]}
