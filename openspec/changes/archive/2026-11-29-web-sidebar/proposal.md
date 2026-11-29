## Why

After login the chat is the whole app, with the light/dark switch floating in a corner. A sidebar on the left gives
the app a home for settings like the theme now and the user menu (logout) next, without crowding the chat.

## What Changes

- New `src/components/Home.tsx`: the page after login, a Mantine `AppShell` with the sidebar on the left and
  `AiChat` as the main area.
- New `src/components/Sidebar.tsx`: the left nav bar. For now it holds the light/dark switch at the bottom.
- `ColorSchemeToggle` moves from the top-right corner into the sidebar and becomes a small Mantine `SegmentedControl`
  pill, "☀ Claro | ☾ Escuro". The user button (next change) goes right below it, after a divider.
- Theme `cursorType: 'pointer'`, so buttons and the pill show the hand cursor.
- `App.tsx` shows `Login` or `Home`. The login page has no switch and follows the computer's setting.

## Out of scope

- User menu and logout (next change), collapsing the sidebar on phones, other nav links.

## Outcome

- After login, `Home` shows the sidebar with the "Claro | Escuro" pill at the bottom and the chat beside it; login has no switch.
- Buttons and the pill show the hand cursor (`cursorType: pointer`); `bun run build` passed.
