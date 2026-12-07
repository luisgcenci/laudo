## 1. Storage bar

- [x] 1.1 `Dados.tsx`: keep `used_bytes`/`max_bytes`, `gb()`, `Progress` bar and the "usados / livres" line above the files
- [x] 1.2 `bun run build` (clean install of bun.lock; also `gb()` gives "1,2", "10", "8,8", 50 MB → "0,05")
- [x] 1.3 Local check: the numbers match `GET /documents` (the user)
- [x] 1.4 Build and `aws s3 sync dist` (run by the user)
