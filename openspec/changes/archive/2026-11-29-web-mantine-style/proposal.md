## Why

The page works but is unstyled browser HTML: plain inputs, no spacing, citations hard to tell apart from the
answer. It should look clean and easy to read for Dad, without writing our own CSS.

## What Changes

- Add Mantine (`@mantine/core`, `@mantine/hooks`) with `bun add`, wrap the app in `MantineProvider`, and import
  Mantine's stylesheet in `src/main.jsx`.
- Login: a centered card with `TextInput` (e-mail), `PasswordInput` (senha), a `Button`, and the error in an `Alert`.
- Ask page: `TextInput` + `Button` for the question, a `Loader` while waiting, the answer in a `Paper`, and each
  citation as a numbered card with the file and page as a title and the excerpt under it.
- Same text, same behavior. No spec delta, because nothing the page does changes.

## Out of scope

- Custom theme or colors, dark mode, logo, layout beyond one centered column.

## Outcome

- Mantine 9 installed; login and ask page restyled and checked on localhost.
- Not deployed on its own: the chat layout change that follows deploys both.
