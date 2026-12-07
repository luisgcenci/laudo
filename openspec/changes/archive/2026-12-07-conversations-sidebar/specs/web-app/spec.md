## MODIFIED Requirements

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

### Requirement: Start a new conversation
The sidebar SHALL show a "Nova conversa" item in its "Conversas" section. Clicking it SHALL show an empty chat, so the next question starts a new conversation (no `conversation_id`). It SHALL be disabled while an answer is loading.

#### Scenario: Start over
- **WHEN** a conversation is open and the user clicks "Nova conversa"
- **THEN** the chat is empty and the next question is sent without `conversation_id`

#### Scenario: Answer loading
- **WHEN** a question is waiting for its answer
- **THEN** "Nova conversa" is disabled

## ADDED Requirements

### Requirement: Reopen my conversations
The sidebar SHALL list the user's conversations under "Conversas" by title, latest message first, from `GET /conversations`, with the open one highlighted. The list SHALL load after login and again after every answer. Clicking a title SHALL load it with `GET /conversations/{id}` and show its turns with their source links on the chat page; the next question continues it. Titles SHALL be disabled while an answer is loading.

#### Scenario: Reopen
- **WHEN** the user clicks an older conversation in the sidebar
- **THEN** the chat shows its questions, answers and links, and a new question is sent with its `conversation_id`

#### Scenario: Moves to the top
- **WHEN** the user asks a follow-up in a conversation that isn't first in the list
- **THEN** after the answer it is first in the list
