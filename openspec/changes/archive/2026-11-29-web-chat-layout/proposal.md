## Why

The ask page looks like a form: a title, a one-line input with a "Perguntar" button, and the answer below it. Chat
apps put the conversation in a big centered area and a growing input at the bottom, which is easier to read and
easier to type a long question into.

## What Changes

- The ask page moves out of `App.jsx` into `src/components/AiChat.jsx`, which gets the ID token as a prop.
  `App.jsx` keeps only the login.
- No "laudo" title on the ask page.
- A centered column that fills the page height: the answer area on top (scrolls when long), the input pinned to
  the bottom.
- The input is a Mantine `Textarea` with `autosize`, so it grows in height as you type.
- Enter sends the question, Shift+Enter adds a new line. A small arrow button (`ActionIcon` with "↑") inside the
  input also sends. No "Perguntar" button.
- Still only the latest answer is shown.
- Deploy: `bun run build` and `aws s3 sync`, which also ships the Mantine styling from the last change.

## Out of scope

- Keeping earlier questions and answers on screen (next change), dark mode, icon library.

## Outcome

- The ask page lives in `src/components/AiChat.jsx`: full-height column, autosize textarea at the bottom, Enter or
  the arrow sends, Shift+Enter adds a line.
- Checked on localhost and deployed; the hosted page shows the new layout with the Mantine styling.
