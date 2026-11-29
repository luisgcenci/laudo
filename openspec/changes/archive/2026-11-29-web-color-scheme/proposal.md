## Why

The page is always light. Reading long answers at night is easier on a dark page, so there should be a small
light/dark switch that's always in reach, on the login and in the chat.

## What Changes

- `MantineProvider defaultColorScheme="auto"`: the first visit follows the computer's setting.
- New `src/components/ColorSchemeToggle.tsx`: a round icon button fixed in the top-right corner, with a moon in
  light mode and a sun in dark mode. Mantine remembers the choice in the browser.
- `App.tsx` renders it once, above `Login` or `AiChat`, so it's on both pages.
- Icons from `@tabler/icons-react` (Mantine's usual icon set).

## Out of scope

- Custom colors or theme, more icons elsewhere, the dark flash before the page script loads (`ColorSchemeScript`).

## Outcome

- Sun/moon switch in the top-right corner on login and chat; first visit follows the computer (`auto`).
- `@tabler/icons-react` installed, `bun run build` passed.
