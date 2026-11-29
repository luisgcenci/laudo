## Why

After `aws s3 sync` of a new build, CloudFront keeps serving the old site: it caches `index.html` for up to a day,
and the old `index.html` points at the old JS files.

## What Changes

- `infra/web.tf`: the default behavior (which serves `index.html`) uses the AWS managed `CachingDisabled` policy.
- A new `/assets/*` behavior keeps `CachingOptimized`. Vite puts a content hash in those file names, so a new
  build always gets new names and caching them is safe.

## Out of scope

- A deploy script or CI, and invalidations as part of every deploy.

## Outcome

- `index.html` is served uncached and `/assets/*` cached; a reload after `aws s3 sync` showed the new build.
