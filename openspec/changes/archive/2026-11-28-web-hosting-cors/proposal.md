## Why

The page is online, but asking a question from it fails: the API's CORS only allows `http://localhost:5173`, so the
browser blocks the answer coming back to the CloudFront address.

## What Changes

- `infra/api.tf`: add the CloudFront page URL (from `aws_cloudfront_distribution.web`) to the API's allowed origins,
  next to `http://localhost:5173`.

## Out of scope

- Custom domain, removing localhost (still used for development).

## Outcome

- `terraform apply` added the CloudFront origin to the API's CORS.
- Logged in on the CloudFront URL and asked a question; the answer came back with citations.
