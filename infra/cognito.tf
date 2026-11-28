# Login for the ask API. Email is the username; only users created in the console can log in.
resource "aws_cognito_user_pool" "laudo" {
  name                     = "laudo"
  username_attributes = ["email"]

  admin_create_user_config {
    allow_admin_create_user_only = true
  }
}

# Public client (no secret) so a browser or the CLI can log in with email + password.
resource "aws_cognito_user_pool_client" "web" {
  name            = "laudo-web"
  user_pool_id    = aws_cognito_user_pool.laudo.id
  generate_secret = false
  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH",
    "ALLOW_REFRESH_TOKEN_AUTH",
  ]
}

# Ids needed to log in from the CLI (and later by the API's authorizer).
output "user_pool_id" {
  value = aws_cognito_user_pool.laudo.id
}

output "web_client_id" {
  value = aws_cognito_user_pool_client.web.id
}
