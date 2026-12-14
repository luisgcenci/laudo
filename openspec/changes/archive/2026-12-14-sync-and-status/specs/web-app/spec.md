## ADDED Requirements

### Requirement: See each file's status on Dados
The "Dados" page SHALL show a filter with how many files are in each `status` from `GET /documents` ("Todos",
"Processando", "Aguardando"); picking one SHALL show only those files. A file that isn't `ready` SHALL show
"Processando…" or "Aguardando sincronização" under its name. The page SHALL NOT reload on its own: an "Atualizar"
button SHALL reload the list and statuses once.

#### Scenario: After an upload
- **WHEN** the user uploads a PDF, waits, and clicks "Atualizar"
- **THEN** the file moves from "Processando" to "Aguardando" and the counts change

#### Scenario: Filter
- **WHEN** the user picks "Processando"
- **THEN** only the files still being split are shown

### Requirement: Sync with the AI from Dados
The "Dados" page SHALL have a "Sincronizar com IA" button, enabled only when a file is "Aguardando sincronização" and
no job is running; when disabled, hovering it SHALL say why ("Indexação em andamento" or "Nenhum arquivo aguardando
sincronização"). Clicking it SHALL call `POST /documents/sync`; while `syncing` is true (as of the last load) the
button SHALL show "Indexando…" (right after a 202, without another load) and the page SHALL show a notice that the
files are being indexed and that "Atualizar" shows the progress. Uploads stay allowed during a sync.

#### Scenario: Sync
- **WHEN** a file is "Aguardando sincronização" and the user clicks "Sincronizar com IA"
- **THEN** the button shows "Indexando…" and, after the job ends and the user clicks "Atualizar", the file
  shows no label

#### Scenario: Nothing to sync
- **WHEN** every file is "Pronto"
- **THEN** the button is disabled
