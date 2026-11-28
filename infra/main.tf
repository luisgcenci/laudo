terraform {
  required_providers {
    aws     = { source = "hashicorp/aws", version = "~> 6.0" }
    archive = { source = "hashicorp/archive", version = "~> 2.0" }
  }
}

provider "aws" {
  region  = "eu-central-1"
  profile = "laudo-infra"
}

variable "kb_id" {
  description = "Bedrock Knowledge Base id (same as LAUDO_KB_ID)"
}

variable "model_arn" {
  description = "Haiku 4.5 inference profile ARN (same as LAUDO_MODEL_ARN)"
}

data "aws_caller_identity" "current" {}

locals {
  account_id = data.aws_caller_identity.current.account_id
}
