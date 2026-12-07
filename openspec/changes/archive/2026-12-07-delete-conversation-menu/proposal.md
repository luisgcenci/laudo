## Why

The API can delete a conversation, but the page has no way to ask for it. The user wants a per-conversation menu in
the sidebar, so delete is there now and more actions can be added to the same menu later.

## What Changes

- `Sidebar.tsx`: each conversation gets a "⋯" button (Mantine `Menu`) at its right, shown on hover and always on the
  open one. The menu has one item, "Apagar". Clicking "⋯" doesn't open the conversation.
- "Apagar" opens a confirmation (Mantine `Modal`): "Apagar conversa?", "Isso não pode ser desfeito.", with
  "Cancelar" and "Apagar" (red).
- `Home.tsx`: `deleteConversation(id)` calls `DELETE {VITE_CONVERSATIONS_URL}/{id}`, reloads the list, and if it was
  the open conversation, shows an empty chat (like "Nova conversa").
- The menu is disabled while an answer is loading, like the rest of the list.

## Out of scope

- Other menu actions (rename, ...), undo, deleting several at once, errors shown on the page.

## Outcome

Mocked-API Playwright run: "⋯" on hover and on the open one, menu click doesn't open the conversation, Cancelar keeps
it, deleting another keeps the chat, deleting the open one empties it. The user's end-to-end test looked good.
