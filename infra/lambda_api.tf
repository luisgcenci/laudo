# Role the Lambda runs as. Only the Lambda service can assume it.
resource "aws_iam_role" "api" {
  name = "laudo-api"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Principal = { Service = "lambda.amazonaws.com" }, Action = "sts:AssumeRole" }]
  })
}

# Same Bedrock permissions as laudo-eval, starting and listing ingestion jobs (the sync after a batch), listing,
# reading and adding (not deleting) files in the documents bucket, deleting the sync flag under flags/, saving and
# reading conversations, plus writing its own logs.
resource "aws_iam_role_policy" "api" {
  name = "laudo-api"
  role = aws_iam_role.api.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "bedrock:Retrieve"
        Resource = aws_bedrockagent_knowledge_base.laudo.arn
      },
      {
        Effect   = "Allow"
        Action   = ["bedrock:StartIngestionJob", "bedrock:ListIngestionJobs"]
        Resource = aws_bedrockagent_knowledge_base.laudo.arn
      },
      {
        Effect   = "Allow"
        Action   = "bedrock:RetrieveAndGenerate"
        Resource = "*"
      },
      {
        Effect   = "Allow"
        Action   = ["bedrock:InvokeModel", "bedrock:GetInferenceProfile"]
        Resource = [var.model_arn, "arn:aws:bedrock:*::foundation-model/anthropic.claude-haiku-4-5*"]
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
      # Signs the upload forms from POST /documents/upload; the form only allows the key the API checked.
      {
        Effect   = "Allow"
        Action   = "s3:PutObject"
        Resource = "${aws_s3_bucket.documents.arn}/*"
      },
      {
        Effect   = "Allow"
        Action   = "s3:DeleteObject"
        Resource = "${aws_s3_bucket.documents.arn}/flags/*"
      },
      {
        Effect   = "Allow"
        Action   = ["dynamodb:PutItem", "dynamodb:UpdateItem", "dynamodb:Query", "dynamodb:GetItem", "dynamodb:BatchWriteItem"]
        Resource = [aws_dynamodb_table.conversations.arn, "${aws_dynamodb_table.conversations.arn}/index/*"]
      },
      {
        Effect   = "Allow"
        Action   = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "arn:aws:logs:eu-central-1:${local.account_id}:log-group:/aws/lambda/laudo-api:*"
      },
    ]
  })
}

# Zips the folder backend/build.sh makes (app/ plus fastapi and mangum). boto3 is already in the Lambda runtime.
data "archive_file" "api" {
  type        = "zip"
  source_dir  = "${path.module}/../backend/build/lambda"
  output_path = "${path.module}/../backend/build/lambda.zip"
}

# The whole FastAPI app. Mangum's handler in app/main.py routes each request.
resource "aws_lambda_function" "api" {
  function_name    = "laudo-api"
  role             = aws_iam_role.api.arn
  runtime          = "python3.13"
  handler          = "app.main.handler"
  filename         = data.archive_file.api.output_path
  source_code_hash = data.archive_file.api.output_base64sha256
  timeout          = 30
  environment {
    variables = {
      LAUDO_KB_ID          = aws_bedrockagent_knowledge_base.laudo.id
      LAUDO_DATA_SOURCE_ID = aws_bedrockagent_data_source.docs.data_source_id
      LAUDO_MODEL_ARN      = var.model_arn
      LAUDO_DOCS_BUCKET    = aws_s3_bucket.documents.bucket
    }
  }
}

# Lets the laudo HTTP API (any route on it) call laudo-api.
resource "aws_lambda_permission" "api" {
  statement_id  = "AllowApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.laudo.execution_arn}/*/*"
}
