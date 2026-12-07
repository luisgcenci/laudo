# Holds Dad's files that the Knowledge Base reads. Private: new buckets block public access by default.
resource "aws_s3_bucket" "documents" {
  bucket = "laudo-docs-${local.account_id}"
}

# Lets the web page (laptop and CloudFront) post files straight to the bucket with a form from POST /documents/upload.
# Only allows the browser to send the request; the form's signature still decides what may be stored.
resource "aws_s3_bucket_cors_configuration" "documents" {
  bucket = aws_s3_bucket.documents.id
  cors_rule {
    allowed_origins = ["http://localhost:5173", "https://${aws_cloudfront_distribution.web.domain_name}"]
    allowed_methods = ["POST"]
    allowed_headers = ["*"]
  }
}
