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
    allow_methods = ["GET", "POST", "DELETE"]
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

# Hands the request to laudo-api and its return value back to the caller.
resource "aws_apigatewayv2_integration" "api" {
  api_id                 = aws_apigatewayv2_api.laudo.id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  payload_format_version = "2.0"
}

# Every POST, whatever the path, goes to the app, which does the routing. Login is still checked here first.
# Not ANY: the browser's CORS preflight (OPTIONS, sent without a token) would match it and get 401 from the
# authorizer. With no OPTIONS route, API Gateway answers the preflight itself from cors_configuration.
resource "aws_apigatewayv2_route" "api" {
  api_id             = aws_apigatewayv2_api.laudo.id
  route_key          = "POST /{proxy+}"
  target             = "integrations/${aws_apigatewayv2_integration.api.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
}

# Same for every GET, e.g. /documents.
resource "aws_apigatewayv2_route" "api_get" {
  api_id             = aws_apigatewayv2_api.laudo.id
  route_key          = "GET /{proxy+}"
  target             = "integrations/${aws_apigatewayv2_integration.api.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
}

# Same for every DELETE, e.g. /conversations/{id}.
resource "aws_apigatewayv2_route" "api_delete" {
  api_id             = aws_apigatewayv2_api.laudo.id
  route_key          = "DELETE /{proxy+}"
  target             = "integrations/${aws_apigatewayv2_integration.api.id}"
  authorization_type = "JWT"
  authorizer_id      = aws_apigatewayv2_authorizer.cognito.id
}

# $default stage: the URL has no stage prefix, and changes go live on apply.
resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.laudo.id
  name        = "$default"
  auto_deploy = true
}

# Lets this API (any route on it) call laudo-api.
resource "aws_lambda_permission" "api" {
  statement_id  = "AllowApiGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.laudo.execution_arn}/*/*"
}

output "ask_url" {
  value = "${aws_apigatewayv2_api.laudo.api_endpoint}/ask"
}

output "documents_url" {
  value = "${aws_apigatewayv2_api.laudo.api_endpoint}/documents"
}

output "conversations_url" {
  value = "${aws_apigatewayv2_api.laudo.api_endpoint}/conversations"
}
