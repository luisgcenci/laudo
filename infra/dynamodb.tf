# Saved conversations: one item per turn plus a META item per conversation, keys described in docs/adr/0021.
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

  attribute {
    name = "user"
    type = "S"
  }

  attribute {
    name = "updated_at"
    type = "S"
  }

  # A user's conversations by last message. Only META items have user and updated_at, so only they are in it.
  global_secondary_index {
    name            = "by-user"
    hash_key        = "user"
    range_key       = "updated_at"
    projection_type = "ALL"
  }
}
