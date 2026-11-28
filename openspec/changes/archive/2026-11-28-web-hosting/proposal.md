## Why

The page only runs on the laptop with `bun run dev`. Dad needs to open it from his own computer, so it has to be
online at an HTTPS address.

## What Changes

- `infra/web.tf`: a private S3 bucket `laudo-web-<account id>` for the built page, and a CloudFront distribution in
  front of it (default `*.cloudfront.net` address, HTTPS, Origin Access Control so only CloudFront can read the
  bucket, `PriceClass_100` for the lowest cost). Output: the page URL.
- `laudo-infra` gets the S3 and CloudFront permissions this needs (inline policy JSON to paste in IAM Identity Center).
- Deploy by hand: `bun run build`, then `aws s3 sync frontend/dist s3://laudo-web-<account id>`.

## Out of scope

- Asking from the hosted page: the API's CORS only allows localhost, so this is the next change.
- Custom domain, deploy from CI, cache invalidation.

## Outcome

- `laudo-infra` extended with S3 (bucket `laudo-web-*` only) and CloudFront permissions.
- `terraform apply` created the bucket, Origin Access Control, distribution and bucket policy.
- After `bun run build` and `aws s3 sync`, the CloudFront URL showed the login form.
