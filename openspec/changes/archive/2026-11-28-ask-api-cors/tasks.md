## 1. CORS

- [x] 1.1 `infra/api.tf`: `cors_configuration` for `http://localhost:5173`, then `terraform apply`
- [x] 1.2 Check with `curl -i -X OPTIONS <api-url>/ask -H "Origin: http://localhost:5173" -H "Access-Control-Request-Method: POST"`
