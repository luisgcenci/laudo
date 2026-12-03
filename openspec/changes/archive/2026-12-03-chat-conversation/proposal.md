## Why

The chat shows one answer at a time: a new question replaces the last answer, and the backend can't tell a follow-up
from a new question. Since `ask-with-history`, `POST /ask` understands follow-ups when it gets the earlier turns. Now
the page has to keep the conversation on screen and send it, so dad can ask "e o prazo dele?" and read back up.

## What Changes

- `AiChat.tsx` keeps a list of turns (`question`, `answer`, `citations`) in state instead of one result.
- The page shows every turn, oldest at the top: the question (right-aligned bubble), the answer, and that answer's
  own source links (same links as today, one per distinct file and page).
- Each `POST /ask` sends `history`: every earlier turn as `{question, answer}` (no citations).
- After sending, the question box is emptied, the question shows at the bottom with "Buscando nos seus arquivos..."
  under it. When the answer arrives it replaces the loading line. Both times the page scrolls to that question.
- Like other chats, a short conversation sits at the bottom, just above the input, and new turns push older ones up.
- The scroll area spans the whole main area, so the scrollbar sits at its right edge and not on top of the text.
- Opening a source from any answer, older ones too, works as today; closing the viewer shows the same conversation.

## Out of scope

- "Nova conversa" button (step 3). Until then a reload starts a new conversation.
- Keeping the chat when switching to Dados (step 4); it still starts empty after Dados.
- Saving conversations (step 5).
- Error messages when `/ask` fails, streaming, formatting the answer text.
