## ADDED Requirements

### Requirement: Upload a PDF from Dados
The "Dados" page SHALL have an "Enviar PDF" button that lets the user pick one PDF, gets a form from
`POST /documents/upload` with its name and size, posts the file to S3 with that form, and then shows the file in the
list and the new storage used. A 413 SHALL show "Não há espaço suficiente para este arquivo." and nothing SHALL be
uploaded.

#### Scenario: New PDF
- **WHEN** the user clicks "Enviar PDF" and picks `Teste.pdf`, which isn't listed yet
- **THEN** `Teste.pdf` appears in the list and the storage used grows by its size

#### Scenario: Doesn't fit
- **WHEN** the picked PDF is bigger than the free space
- **THEN** the page shows "Não há espaço suficiente para este arquivo." and the list doesn't change

### Requirement: Confirm before replacing a file
When the picked PDF has the same name as a listed file, the page SHALL ask "Substituir arquivo?" before uploading,
with "Cancelar" and "Substituir".

#### Scenario: Cancel
- **WHEN** the user picks `Unidade 1.pdf` and clicks "Cancelar"
- **THEN** nothing is uploaded and the list doesn't change

#### Scenario: Replace
- **WHEN** the user picks `Unidade 1.pdf` and clicks "Substituir"
- **THEN** the upload replaces the file in the bucket and the list still shows `Unidade 1.pdf` once
