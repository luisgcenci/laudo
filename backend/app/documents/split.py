import json
from io import BytesIO
from urllib.parse import unquote_plus

import boto3
from pypdf import PdfReader

from app.documents import service

# Runs in its own Lambda, laudo-split (infra/lambda_split.tf), on every PDF stored in the documents bucket. Writes
# each page's text to pages/<file>/<n>.txt with the original name and page in a .metadata.json the Knowledge Base
# reads, so no chunk mixes two pages and citations keep their page (docs/adr/0022). Not a FastAPI route: S3 calls it
# directly, so it uses its own client instead of Depends.

# Made once per Lambda instance and reused by the next events.
s3 = boto3.client("s3")


def handler(event, context):
    for record in event["Records"]:
        bucket = record["s3"]["bucket"]["name"]
        # S3 sends the key URL-encoded ("Unidade+1.pdf").
        name = unquote_plus(record["s3"]["object"]["key"])
        # Only Dad's files at the top level; the event filter already limits it to .pdf and .PDF.
        if "/" in name or not name.lower().endswith(".pdf"):
            continue
        split(bucket, name)
    # Once per event, after its files are split: if they were the last of a batch still being split, start the
    # ingestion job (docs/adr/0024).
    service.sync_if_ready(s3, service.bedrock_agent())


def split(bucket, name):
    # Remove the pages of an earlier version first: a replacement with fewer pages would leave stale ones.
    # Each listing page holds up to 1000 keys, the most one delete_objects call takes.
    for listing in s3.get_paginator("list_objects_v2").paginate(Bucket=bucket, Prefix=f"pages/{name}/"):
        old = [{"Key": obj["Key"]} for obj in listing.get("Contents", [])]
        if old:
            s3.delete_objects(Bucket=bucket, Delete={"Objects": old})

    reader = PdfReader(BytesIO(s3.get_object(Bucket=bucket, Key=name)["Body"].read()))
    written = 0
    for n, page in enumerate(reader.pages, start=1):
        text = page.extract_text()
        # No text to search (e.g. a scanned page or a picture): nothing for the Knowledge Base to index.
        if not text.strip():
            continue
        key = f"pages/{name}/{n}.txt"
        s3.put_object(Bucket=bucket, Key=key, Body=text.encode(), ContentType="text/plain; charset=utf-8")
        metadata = {"metadataAttributes": {"file": name, "page": n}}
        s3.put_object(Bucket=bucket, Key=f"{key}.metadata.json", Body=json.dumps(metadata))
        written += 1
    # Pages are written one by one, so a page existing doesn't mean the split is done; this empty marker does. Its
    # time tells GET /documents the file is ready to index (docs/adr/0024). Outside pages/, so it's never indexed;
    # .done, not .pdf, so it doesn't call this Lambda again.
    s3.put_object(Bucket=bucket, Key=f"split-done/{name}.done", Body=b"")
    # Shows in the Lambda's CloudWatch logs.
    print(f"split {name}: {written} of {len(reader.pages)} pages")
