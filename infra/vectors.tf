# Where the Knowledge Base stores the embedded chunks of Dad's files.
resource "aws_s3vectors_vector_bucket" "docs" {
  vector_bucket_name = "laudo-vectors-${local.account_id}"
}

# Matches Titan Text Embeddings v2 (1024 floats). Bedrock puts the chunk text in AMAZON_BEDROCK_TEXT, which is
# too big for filterable metadata, so these two keys are non-filterable.
resource "aws_s3vectors_index" "docs" {
  index_name         = "laudo-docs"
  vector_bucket_name = aws_s3vectors_vector_bucket.docs.vector_bucket_name
  data_type          = "float32"
  dimension          = 1024
  distance_metric    = "cosine"

  metadata_configuration {
    non_filterable_metadata_keys = ["AMAZON_BEDROCK_TEXT", "AMAZON_BEDROCK_METADATA"]
  }
}
