## Why

Step 3 of the continuous chat. Today the only way to start over is reloading the page. Since every question now
carries the earlier turns as history, the user needs a way to drop them when changing topic, so old turns don't steer
the rewrite of a new question.

## What Changes

- `AiChat.tsx`: a "Nova conversa" button above the input, on the right. It empties `turns`, so the next question
  goes with no history.
- It shows only when there's at least one turn, and is disabled while an answer is loading (an answer that arrives
  after clearing would bring the old turns back).

## Out of scope

- Keeping the chat when switching to Dados (step 4) and saving conversations (step 5).
- A confirmation dialog, a list of past conversations, the button in the sidebar.
