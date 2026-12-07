## MODIFIED Requirements

### Requirement: Ask a question and see its sources
The web app SHALL send the question to `POST /ask` with the ID token from the login in the `Authorization` header
when the user presses Enter or the arrow button, with the
`conversation_id` of the conversation (see "Keep the conversation id"), not its earlier turns. It SHALL show the whole conversation, oldest first: each question, its answer, and that answer's sources
as links, one per distinct file and page, written `file, p. X`. A citation without a page SHALL show `p. ?`. Excerpts
SHALL NOT be shown. Shift+Enter SHALL add a new line instead of sending. The conversation SHALL only be kept on the
page: a reload starts a new one.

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

### Requirement: Start a new conversation
The ask page SHALL show a "Nova conversa" button above the question input when the conversation has at least one turn. Clicking it SHALL empty the conversation, so the next question starts a new conversation (no `conversation_id`). The button SHALL be disabled while an answer is loading.

#### Scenario: Start over
- **WHEN** the conversation has turns and the user clicks "Nova conversa"
- **THEN** the turns disappear, the button hides, and the next question is sent without `conversation_id`

#### Scenario: Answer loading
- **WHEN** a question is waiting for its answer
- **THEN** "Nova conversa" is disabled

#### Scenario: Empty conversation
- **WHEN** there are no turns yet
- **THEN** the button is not shown
