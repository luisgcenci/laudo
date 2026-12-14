## REMOVED Requirements

### Requirement: Upload a PDF from Dados
**Reason**: Replaced by "Upload PDFs from Dados", which takes several files at once.
**Migration**: Pick one file in the same picker; it's a batch of one.

### Requirement: Confirm before replacing a file
**Reason**: Replaced by "Confirm before replacing files", one confirmation for the whole batch.
**Migration**: A batch with one listed name shows the same confirmation with that one name.

## ADDED Requirements

### Requirement: Upload PDFs from Dados
The "Dados" page SHALL have an "Enviar PDFs" button that lets the user pick one or more PDFs, gets their forms from
`POST /documents/upload` and sends the files one after the other, showing "Enviando N de M" on the button, then
reloads the list and storage used once. A 400, 413 or 409 SHALL show one message and nothing SHALL be sent. While a
file is "Processando…" or `syncing` is true, the button SHALL be disabled and hovering it SHALL say "Aguarde o
processamento terminar".

#### Scenario: Several new PDFs
- **WHEN** the user picks `A.pdf`, `B.pdf` and `C.pdf`, none listed yet
- **THEN** the button shows "Enviando 1 de 3" to "Enviando 3 de 3", and then all three are in the list

#### Scenario: Doesn't fit
- **WHEN** the picked PDFs together are bigger than the free space
- **THEN** the page shows "Não há espaço suficiente para estes arquivos." and nothing is sent

#### Scenario: Work in progress
- **WHEN** a file is still "Processando…"
- **THEN** "Enviar PDFs" is disabled and its tooltip says "Aguarde o processamento terminar"

### Requirement: Confirm before replacing files
When any picked PDF has the same name as a listed file, the page SHALL ask once "Substituir arquivos?", listing those
names, with "Cancelar" (nothing is sent) and "Substituir" (the whole batch is sent).

#### Scenario: Cancel
- **WHEN** the user picks `Unidade 1.pdf` and `Novo.pdf` and clicks "Cancelar"
- **THEN** nothing is uploaded and the list doesn't change

#### Scenario: Replace
- **WHEN** the user picks `Unidade 1.pdf` and `Novo.pdf` and clicks "Substituir"
- **THEN** both are sent, and the list shows `Unidade 1.pdf` once and `Novo.pdf`
