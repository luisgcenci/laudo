# Saved conversations: one item per turn plus a META item per conversation, keys described in docs/adr/0018.
# On-demand billing: pay per request, nothing when idle.
resource "aws_dynamodb_table" "conversations" {
  name         = "laudo-conversations"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "PK"
  range_key    = "SK"

  attribute {
    name = "PK"
    type = "S"
  }

  attribute {
    name = "SK"
    type = "S"
  }
}
