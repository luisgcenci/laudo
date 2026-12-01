import json
import os
from io import BytesIO

import boto3
from pypdf import PdfReader, PdfWriter

# Splits each PDF at the top of the documents bucket into one PDF per page under pages/<file>/, with the
# original name and page in a .metadata.json the Knowledge Base reads. See docs/adr/0012.
BUCKET = os.environ["LAUDO_DOCS_BUCKET"]
# Empty object written after each successful run; its upload date is when the last run finished.
# Outside pages/ so it isn't indexed, and under a prefix so Dados doesn't list it.
MARKER = "split-pages/last-run"

client = boto3.Session(profile_name="laudo-infra").client("s3")

marker = client.list_objects_v2(Bucket=BUCKET, Prefix=MARKER).get("Contents")
last_run = marker[0]["LastModified"] if marker else None

# Delimiter: only the top level, the originals (about 10), not the page copies.
for obj in client.list_objects_v2(Bucket=BUCKET, Delimiter="/").get("Contents", []):
    name = obj["Key"]
    if not name.endswith(".pdf"):
        continue
    # Uploaded before the last run, so already split.
    if last_run and obj["LastModified"] < last_run:
        print(f"skip {name}")
        continue

    reader = PdfReader(BytesIO(client.get_object(Bucket=BUCKET, Key=name)["Body"].read()))
    written = 0
    for n, page in enumerate(reader.pages, start=1):
        # No text to search (e.g. a scanned page or a picture): nothing for the Knowledge Base to index.
        if not page.extract_text().strip():
            continue
        writer = PdfWriter()
        writer.add_page(page)
        body = BytesIO()
        writer.write(body)
        key = f"pages/{name}/{n}.pdf"
        client.put_object(Bucket=BUCKET, Key=key, Body=body.getvalue())
        metadata = {"metadataAttributes": {"file": name, "page": n}}
        client.put_object(Bucket=BUCKET, Key=f"{key}.metadata.json", Body=json.dumps(metadata))
        written += 1
    print(f"split {name}: {written} of {len(reader.pages)} pages")

client.put_object(Bucket=BUCKET, Key=MARKER, Body=b"")
