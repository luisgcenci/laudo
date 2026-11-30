## 1. Open a document

- [x] 1.1 `service.document_url` + `GET /documents/{name}` returning a 5-minute presigned link
- [x] 1.2 `infra/lambda.tf`: `s3:GetObject` on `laudo-docs-<account id>/*` for the `laudo-api` role
- [x] 1.3 `Dados.tsx`: click a tile → fetch the link with the ID token → show it in an iframe inside a Modal
- [x] 1.4 `bun run build` passes; after `build.sh` + `terraform apply`, clicking a PDF on "Dados" opens it in a viewer inside the app
