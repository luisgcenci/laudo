# Role the Knowledge Base runs as. Only Bedrock, and only for this account, can assume it.
resource "aws_iam_role" "kb" {
  name = "laudo-kb"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "bedrock.amazonaws.com" }
      Action    = "sts:AssumeRole"
      Condition = { StringEquals = { "aws:SourceAccount" = local.account_id } }
    }]
  })
}

# Embed text with Titan v2, read Dad's files, and read and write the vector index.
resource "aws_iam_role_policy" "kb" {
  name = "laudo-kb"
  role = aws_iam_role.kb.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "bedrock:InvokeModel"
        Resource = "arn:aws:bedrock:eu-central-1::foundation-model/amazon.titan-embed-text-v2:0"
      },
      {
        Effect   = "Allow"
        Action   = "s3:ListBucket"
        Resource = aws_s3_bucket.documents.arn
      },
      {
        Effect   = "Allow"
        Action   = "s3:GetObject"
        Resource = "${aws_s3_bucket.documents.arn}/*"
      },
      {
        Effect   = "Allow"
        Action   = ["s3vectors:GetIndex", "s3vectors:QueryVectors", "s3vectors:PutVectors", "s3vectors:GetVectors", "s3vectors:DeleteVectors"]
        Resource = aws_s3vectors_index.docs.index_arn
      },
    ]
  })
}

# Ties it together: embeds with Titan v2 and stores the vectors in our index.
resource "aws_bedrockagent_knowledge_base" "laudo" {
  name     = "laudo"
  role_arn = aws_iam_role.kb.arn

  knowledge_base_configuration {
    type = "VECTOR"
    vector_knowledge_base_configuration {
      embedding_model_arn = "arn:aws:bedrock:eu-central-1::foundation-model/amazon.titan-embed-text-v2:0"
      embedding_model_configuration {
        bedrock_embedding_model_configuration {
          dimensions          = 1024
          embedding_data_type = "FLOAT32"
        }
      }
    }
  }

  storage_configuration {
    type = "S3_VECTORS"
    s3_vectors_configuration {
      index_arn = aws_s3vectors_index.docs.index_arn
    }
  }

  # Bedrock checks the role's access when the KB is created, so the policy must exist first.
  depends_on = [aws_iam_role_policy.kb]
}

# Dad's files, one PDF per page (backend/scripts/split_pages.py, ADR 0012), so no chunk mixes two pages.
# No chunking block: Bedrock's default chunking, same as the old data source.
resource "aws_bedrockagent_data_source" "docs" {
  name              = "laudo-docs"
  knowledge_base_id = aws_bedrockagent_knowledge_base.laudo.id

  data_source_configuration {
    type = "S3"
    s3_configuration {
      bucket_arn         = aws_s3_bucket.documents.arn
      inclusion_prefixes = ["pages/"]
    }
  }
}

output "kb_id" {
  value = aws_bedrockagent_knowledge_base.laudo.id
}

output "data_source_id" {
  value = aws_bedrockagent_data_source.docs.data_source_id
}
