# web-app Specification

## Purpose
Log in and ask a question from a page on the laptop and see the answer with links to its sources (file, page).

## Requirements

### Requirement: Log in with email and password
The web app SHALL show a Portuguese login form and log in with Cognito `USER_PASSWORD_AUTH` on the `laudo-web`
client through Amplify Auth. The session SHALL be kept in the browser, and the ID token sent to `/ask` SHALL be
refreshed when it has expired.

#### Scenario: Correct password
- **WHEN** a created user enters their email and password
- **THEN** the login form is replaced by the question form

#### Scenario: Wrong password
- **WHEN** the password is wrong
- **THEN** the app shows "E-mail ou senha incorretos." and stays on the login form

#### Scenario: Page reload
- **WHEN** a logged-in user reloads the page
- **THEN** the question form is shown without logging in again

#### Scenario: Expired ID token
- **WHEN** the user asks a question more than an hour after logging in
- **THEN** the app sends a refreshed ID token and gets the answer

### Requirement: Ask a question and see its sources
The web app SHALL send the question to `POST /ask` with the ID token from the login in the `Authorization` header
when the user presses Enter or the arrow button, with the
`conversation_id` of the conversation (see "Keep the conversation id"), not its earlier turns. It SHALL show the whole conversation, oldest first: each question, its answer, and that answer's sources
as links, one per distinct file and page, written `file, p. X`. A citation without a page SHALL show `p. ?`. Excerpts
SHALL NOT be shown. Shift+Enter SHALL add a new line instead of sending. A reload SHALL start a new
conversation; earlier ones stay in the sidebar (see "Reopen my conversations").

#### Scenario: Question covered by the files
- **WHEN** the logged-in user types a question covered by the files and presses Enter
- **THEN** the app shows the question, the Portuguese answer and a link for each cited file and page

#### Scenario: Follow-up question
- **WHEN** the user has one answer on screen and asks "e o prazo dele?"
- **THEN** the request has the first answer's `conversation_id` and no `history`, and the page shows both turns, each with its own links

#### Scenario: Short conversation
- **WHEN** the conversation is shorter than the page
- **THEN** it sits at the bottom, right above the question box, and each new turn pushes the older ones up

#### Scenario: Same page cited twice
- **WHEN** two citations of one answer have the same file and page
- **THEN** the app shows one link for them under that answer

#### Scenario: New line in the question
- **WHEN** the user presses Shift+Enter in the question box
- **THEN** a new line is added and nothing is sent

#### Scenario: Question not covered by the files
- **WHEN** the API answers "Não encontrado nos seus arquivos."
- **THEN** the app shows that text and no links under it

#### Scenario: Waiting for the answer
- **WHEN** the question has been sent and no answer has arrived yet
- **THEN** the question box is empty, the question is shown at the bottom with "Buscando nos seus arquivos..." under it, and the arrow button is disabled

### Requirement: Switch between light and dark
The web app SHALL show a "Claro | Escuro" pill with sun and moon icons at the bottom of the left sidebar after login. The login page SHALL
follow the computer's color setting. A choice made with the switch SHALL be remembered in that browser.

#### Scenario: Switch to dark
- **WHEN** the page is light and the user picks "Escuro" in the sidebar
- **THEN** the page turns dark and "Escuro" is selected

#### Scenario: Choice is remembered
- **WHEN** the user picked dark and reloads the page
- **THEN** the page is still dark

### Requirement: Log out from the user menu
The web app SHALL show the logged-in user's email at the bottom of the sidebar. Clicking it SHALL open a menu with
"Sair", which ends the session in the browser and shows the login.

#### Scenario: Log out
- **WHEN** the user opens the user menu and clicks "Sair"
- **THEN** the login form is shown

#### Scenario: Reload after logout
- **WHEN** the user logged out and reloads the page
- **THEN** the login form is still shown

### Requirement: Switch between Home and Dados
The web app SHALL show "Home" and "Dados" links at the top of the left sidebar after login, with the open one
highlighted. "Home" SHALL show the chat and SHALL be open after login. "Dados" SHALL show the files page. Going to "Dados" and back SHALL keep the open conversation.

#### Scenario: Open Dados
- **WHEN** the logged-in user clicks "Dados" in the sidebar
- **THEN** the main area shows the files page and "Dados" is highlighted

#### Scenario: Back to the chat
- **WHEN** the user is on "Dados" and clicks "Home"
- **THEN** the main area shows the chat again

#### Scenario: Chat kept
- **WHEN** the user has a conversation open, opens "Dados" and clicks "Home"
- **THEN** the same conversation is shown

### Requirement: See the files as icons
The "Dados" page SHALL call `GET /documents` with the ID token from the login in the `Authorization` header and show
each file as a file icon with its name below, in a grid. A file whose name ends in `.pdf` SHALL get a PDF icon, any
other file a plain file icon.

#### Scenario: Files in the bucket
- **WHEN** the user opens "Dados"
- **THEN** every file in the documents bucket is shown once, with its icon and name

### Requirement: Open a file from Dados
Clicking a file on the "Dados" page SHALL call `GET /documents/<name>` with the ID token and show the returned link
in a viewer inside the app (a modal titled with the file name), using the browser's own PDF viewer. Closing the
viewer SHALL show the files again.

#### Scenario: Open a PDF
- **WHEN** the user clicks a PDF on "Dados"
- **THEN** a viewer inside the app shows the PDF

#### Scenario: Close the viewer
- **WHEN** the user closes the viewer
- **THEN** the files are shown again

### Requirement: Open a source from the chat
Clicking a source link under any answer SHALL call `GET /documents/<file>` with the ID token and show the file in the
same viewer as the "Dados" page, on top of the chat, at the cited page. Closing the viewer SHALL show the same
conversation.

#### Scenario: Open a cited page
- **WHEN** the user clicks `Unidade 1.pdf, p. 3` under an answer
- **THEN** a viewer inside the app shows `Unidade 1.pdf` at page 3

#### Scenario: Close the viewer
- **WHEN** the user closes the viewer
- **THEN** the chat shows the same conversation, with every question, answer and link

### Requirement: Start a new conversation
The sidebar SHALL show a "Nova conversa" item in its "Conversas" section. Clicking it SHALL show an empty chat, so the next question starts a new conversation (no `conversation_id`). It SHALL be disabled while an answer is loading.

#### Scenario: Start over
- **WHEN** a conversation is open and the user clicks "Nova conversa"
- **THEN** the chat is empty and the next question is sent without `conversation_id`

#### Scenario: Answer loading
- **WHEN** a question is waiting for its answer
- **THEN** "Nova conversa" is disabled

### Requirement: Keep the conversation id
The ask page SHALL send the `conversation_id` returned by the last answer with the next question, and "Nova conversa" SHALL clear it, so the next question starts a new saved conversation.

#### Scenario: Same conversation
- **WHEN** the user asks a second question in the chat
- **THEN** the request has the `conversation_id` from the first answer

#### Scenario: New conversation
- **WHEN** the user clicks "Nova conversa" and asks a question
- **THEN** the request has no `conversation_id`

### Requirement: Reopen my conversations
The sidebar SHALL list the user's conversations under "Conversas" by title, latest message first, from `GET /conversations`, with the open one highlighted. The list SHALL load after login and again after every answer. Clicking a title SHALL load it with `GET /conversations/{id}` and show its turns with their source links on the chat page; the next question continues it. Titles SHALL be disabled while an answer is loading.

#### Scenario: Reopen
- **WHEN** the user clicks an older conversation in the sidebar
- **THEN** the chat shows its questions, answers and links, and a new question is sent with its `conversation_id`

#### Scenario: Moves to the top
- **WHEN** the user asks a follow-up in a conversation that isn't first in the list
- **THEN** after the answer it is first in the list

### Requirement: Delete a conversation from the sidebar
Each conversation in the sidebar SHALL have a "⋯" menu, shown on hover and always on the open conversation, with an "Apagar" item. "Apagar" SHALL ask for confirmation ("Apagar conversa?", "Isso não pode ser desfeito.", "Cancelar" / "Apagar"). Confirming SHALL call `DELETE /conversations/{id}` and remove it from the list; if it was open, the chat SHALL be empty, as after "Nova conversa". The menu SHALL be disabled while an answer is loading.

#### Scenario: Delete another conversation
- **WHEN** the user opens the "⋯" menu of a conversation that isn't open, clicks "Apagar" and confirms
- **THEN** it disappears from the list and the open chat stays as it was

#### Scenario: Delete the open conversation
- **WHEN** the user deletes the conversation shown in the chat
- **THEN** it disappears from the list and the chat is empty

#### Scenario: Cancel
- **WHEN** the user clicks "Apagar" and then "Cancelar"
- **THEN** nothing is deleted

#### Scenario: Menu button
- **WHEN** the user clicks "⋯" on a conversation
- **THEN** the menu opens and the conversation is not opened

### Requirement: See the storage used on Dados
The "Dados" page SHALL show, above the files, a bar filled to `used_bytes / max_bytes` from `GET /documents` and the
text "<used> GB usados de <max> GB · <free> GB livres", where free is `max_bytes - used_bytes`, in GB (1024³ bytes)
written with a comma, up to 2 decimals.

#### Scenario: Storage shown
- **WHEN** the user opens "Dados" and `GET /documents` returns `used_bytes` 1288490189 and `max_bytes` 10737418240
- **THEN** the page shows "1,2 GB usados de 10 GB · 8,8 GB livres" and the bar is 12% full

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
