## 1. Upload button

- [x] 1.1 `Dados.tsx`: `load` callable again; "Enviar PDF" `FileButton`; same-name confirmation; form request, S3 post, reload; loading and error text
- [x] 1.2 `bun run build`
- [x] 1.3 Local check (the user, `bun run dev`): upload a new PDF → listed and the bar grows; same name → confirmation, "Cancelar" uploads nothing, "Substituir" replaces it
- [ ] 1.4 Build and `aws s3 sync dist` (run by the user)
