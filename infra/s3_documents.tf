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

# Every new or replaced object ending in .pdf or .PDF calls laudo-split (infra/lambda_split.tf). The suffix filter is
# case-sensitive, hence two rules. The Lambda only writes .txt and .json, so its own writes never call it again.
# A bucket has one notification configuration, so it lives here with the bucket.
resource "aws_s3_bucket_notification" "documents" {
  bucket = aws_s3_bucket.documents.id

  lambda_function {
    lambda_function_arn = aws_lambda_function.split.arn
    events              = ["s3:ObjectCreated:*"]
    filter_suffix       = ".pdf"
  }

  lambda_function {
    lambda_function_arn = aws_lambda_function.split.arn
    events              = ["s3:ObjectCreated:*"]
    filter_suffix       = ".PDF"
  }

  # S3 checks it may call the Lambda when the notification is saved.
  depends_on = [aws_lambda_permission.split]
}
