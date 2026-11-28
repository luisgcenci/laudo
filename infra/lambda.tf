# Role the Lambda runs as. Only the Lambda service can assume it.
resource "aws_iam_role" "ask" {
  name = "laudo-ask"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Principal = { Service = "lambda.amazonaws.com" }, Action = "sts:AssumeRole" }]
  })
}

# Same Bedrock permissions as laudo-eval, plus writing its own logs.
resource "aws_iam_role_policy" "ask" {
  name = "laudo-ask"
  role = aws_iam_role.ask.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect   = "Allow"
        Action   = "bedrock:Retrieve"
        Resource = "arn:aws:bedrock:eu-central-1:${local.account_id}:knowledge-base/${var.kb_id}"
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
        Action   = ["logs:CreateLogGroup", "logs:CreateLogStream", "logs:PutLogEvents"]
        Resource = "arn:aws:logs:eu-central-1:${local.account_id}:log-group:/aws/lambda/laudo-ask:*"
      },
    ]
  })
}

# Zips backend/ask.py. boto3 is already in the Lambda runtime, so nothing else goes in.
data "archive_file" "ask" {
  type        = "zip"
  source_file = "${path.module}/../backend/ask.py"
  output_path = "${path.module}/../build/ask.zip"
}

resource "aws_lambda_function" "ask" {
  function_name    = "laudo-ask"
  role             = aws_iam_role.ask.arn
  runtime          = "python3.13"
  handler          = "ask.handler"
  filename         = data.archive_file.ask.output_path
  source_code_hash = data.archive_file.ask.output_base64sha256
  timeout          = 30
  environment {
    variables = {
      LAUDO_KB_ID     = var.kb_id
      LAUDO_MODEL_ARN = var.model_arn
    }
  }
}
