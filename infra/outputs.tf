output "ask_url" {
  value = "${aws_apigatewayv2_api.laudo.api_endpoint}/ask"
}

output "documents_url" {
  value = "${aws_apigatewayv2_api.laudo.api_endpoint}/documents"
}

output "conversations_url" {
  value = "${aws_apigatewayv2_api.laudo.api_endpoint}/conversations"
}

# Ids needed to log in from the CLI (and later by the API's authorizer).
output "user_pool_id" {
  value = aws_cognito_user_pool.laudo.id
}

output "web_client_id" {
  value = aws_cognito_user_pool_client.web.id
}

output "kb_id" {
  value = aws_bedrockagent_knowledge_base.laudo.id
}

output "data_source_id" {
  value = aws_bedrockagent_data_source.docs.data_source_id
}

output "web_url" {
  value = "https://${aws_cloudfront_distribution.web.domain_name}"
}
