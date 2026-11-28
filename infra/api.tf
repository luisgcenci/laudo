# HTTPS endpoint for asking questions. Pay per request, no idle cost.
resource "aws_apigatewayv2_api" "laudo" {
  name          = "laudo"
  protocol_type = "HTTP"

  # Lets the web page (laptop and CloudFront) read responses. Browsers block other origins.
  cors_configuration {
    allow_origins = [
      "http://localhost:5173",
      "https://${aws_cloudfront_distribution.web.domain_name}",
    ]
    allow_methods = ["POST"]
    allow_headers = ["authorization", "content-type"]
  }
}

# Checks the ID token from the laudo pool before any request reaches the Lambda.
resource "aws_apigatewayv2_authorizer" "cognito" {
  api_id           = aws_apigatewayv2_api.laudo.id
  name             = "cognito"
  authorizer_type  = "JWT"
  identity_sources = ["$request.header.Authorization"]
  jwt_configuration {
    issuer   = "https://${aws_cognito_user_pool.laudo.endpoint}"
    audience = [aws_cognito_user_pool_client.web.id]
  }
}

# Hands the request to laudo-ask and its return value back to the caller.
resource "aws_apigatewayv2_integration" "ask" {
  api_id                 = aws_apigatewayv2_api.laudo.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.ask.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "ask" {
  api_id             = aws_apigatewayv2_api.laudo.id
  route_key          = "POST /ask"
  target             = "integrations/${aws_apigatewayv2_integration.ask.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
}

# $default stage: the URL has no stage prefix, and changes go live on apply.
resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.laudo.id
  name        = "$default"
  auto_deploy = true
}

# Lets this API (and only POST /ask on it) call laudo-ask.
resource "aws_lambda_permission" "api" {
  statement_id  = "AllowApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.ask.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.laudo.execution_arn}/*/POST/ask"
}

output "ask_url" {
  value = "${aws_apigatewayv2_api.laudo.api_endpoint}/ask"
}
