## 1. Fresh page after deploy

- [ ] 1.1 `infra/web.tf`: default behavior `CachingDisabled`, `/assets/*` behavior `CachingOptimized`, then `terraform apply`
- [ ] 1.2 After the next `aws s3 sync`, a reload shows the new build without an invalidation
