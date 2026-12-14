## REMOVED Requirements

### Requirement: See each file's status on Dados
**Reason**: Replaced by "See what's in progress on Dados": one banner instead of a filter and a label per file.
**Migration**: None; the API still returns each file's `status`.

### Requirement: Sync with the AI from Dados
**Reason**: The sync starts by itself after each batch ("Upload PDFs from Dados").
**Migration**: None.

## ADDED Requirements

### Requirement: See what's in progress on Dados
While a file is `processing`, the "Dados" page SHALL show a banner "Processando N arquivos…"; otherwise, while
`syncing` is true, "Indexando seus arquivos para a IA…"; each with "Isso pode levar alguns minutos." and an
"Atualizar" link that reloads the list once. With nothing in progress there SHALL be no banner. The page SHALL NOT
reload on its own.

#### Scenario: After a batch
- **WHEN** the user uploads 3 PDFs and clicks "Atualizar" from time to time
- **THEN** the banner goes from "Processando 3 arquivos…" to "Indexando…" and then disappears

## MODIFIED Requirements

### Requirement: Upload PDFs from Dados
The "Dados" page SHALL have an "Enviar PDFs" button that lets the user pick one or more PDFs, gets their forms from
`POST /documents/upload` and sends the files one after the other, showing "Enviando N de M" on the button, then calls
`POST /documents/sync` and reloads the list and storage used once. A 400, 413 or 409 SHALL show one message and
nothing SHALL be sent. While a file is `processing` or `syncing` is true, the button SHALL be disabled and hovering it
SHALL say "Aguarde o processamento terminar".

#### Scenario: Several new PDFs
- **WHEN** the user picks `A.pdf`, `B.pdf` and `C.pdf`, none listed yet
- **THEN** the button shows "Enviando 1 de 3" to "Enviando 3 de 3", and then all three are in the list

#### Scenario: Doesn't fit
- **WHEN** the picked PDFs together are bigger than the free space
- **THEN** the page shows "Não há espaço suficiente para estes arquivos." and nothing is sent

#### Scenario: Work in progress
- **WHEN** a file is still `processing`
- **THEN** "Enviar PDFs" is disabled and its tooltip says "Aguarde o processamento terminar"
