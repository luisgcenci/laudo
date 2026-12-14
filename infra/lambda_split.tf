# Role the split Lambda runs as. Only the Lambda service can assume it.
resource "aws_iam_role" "split" {
  name = "laudo-split"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Principal = { Service = "lambda.amazonaws.com" }, Action = "sts:AssumeRole" }]
  })
}

# Read the uploaded PDFs, write and delete only the page copies under pages/, write the split-done/ markers. For the
# sync after a batch: list the whole bucket (every file's status), delete the flag under flags/, start and list
# ingestion jobs. Plus write its own logs.
resource "aws_iam_role_policy" "split" {
  name = "laudo-split"
  role = aws_iam_role.split.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "s3:GetObject"
        Resource = "${aws_s3_bucket.documents.arn}/*"
      },
      {
        Effect   = "Allow"
        Action   = "s3:ListBucket"
        Resource = aws_s3_bucket.documents.arn
      },
      {
        Effect   = "Allow"
        Action   = ["s3:PutObject", "s3:DeleteObject"]
        Resource = "${aws_s3_bucket.documents.arn}/pages/*"
      },
      {
        Effect   = "Allow"
        Action   = "s3:PutObject"
        Resource = "${aws_s3_bucket.documents.arn}/split-done/*"
      },
      {
        Effect   = "Allow"
        Action   = "s3:DeleteObject"
        Resource = "${aws_s3_bucket.documents.arn}/flags/*"
      },
      {
        Effect   = "Allow"
        Action   = ["bedrock:StartIngestionJob", "bedrock:ListIngestionJobs"]
        Resource = aws_bedrockagent_knowledge_base.laudo.arn
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "arn:aws:logs:eu-central-1:${local.account_id}:log-group:/aws/lambda/laudo-split:*"
      },
    ]
  })
}

# Splits each uploaded PDF into text pages (backend/app/documents/split.py). Same zip as laudo-api, another handler.
# 1024 MB and 5 minutes leave room for a large PDF, read whole into memory; it only runs on uploads.
resource "aws_lambda_function" "split" {
  function_name    = "laudo-split"
  role             = aws_iam_role.split.arn
  runtime          = "python3.13"
  handler          = "app.documents.split.handler"
  filename         = data.archive_file.api.output_path
  source_code_hash = data.archive_file.api.output_base64sha256
  memory_size      = 1024
  timeout          = 300
  # documents/service.py reads these when split.py imports it (for sync_if_ready).
  environment {
    variables = {
      LAUDO_DOCS_BUCKET    = aws_s3_bucket.documents.bucket
      LAUDO_KB_ID          = aws_bedrockagent_knowledge_base.laudo.id
      LAUDO_DATA_SOURCE_ID = aws_bedrockagent_data_source.docs.data_source_id
    }
  }
}

# Lets S3 (only for the documents bucket, in this account) call laudo-split.
resource "aws_lambda_permission" "split" {
  statement_id   = "AllowS3"
  action         = "lambda:InvokeFunction"
  function_name  = aws_lambda_function.split.function_name
  principal      = "s3.amazonaws.com"
  source_arn     = aws_s3_bucket.documents.arn
  source_account = local.account_id
}
