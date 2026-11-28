# Holds Dad's files that the Knowledge Base reads. Private: new buckets block public access by default.
resource "aws_s3_bucket" "documents" {
  bucket = "laudo-docs-${local.account_id}"
}
