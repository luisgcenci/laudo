## Why

Now that the login is remembered, there is no way to leave it: on a shared computer anyone who opens the page is
logged in as Dad. The sidebar needs a user button with a way to log out.

## What Changes

- New `src/components/UserMenu.tsx` at the very bottom of the sidebar, under a `Divider` below the "Claro | Escuro"
  pill: an avatar with the first letter of the email, the email, and a chevron.
- Clicking it opens a Mantine `Menu` with one item, "Sair" (logout icon). It calls Amplify `signOut()`, which clears
  the stored tokens, and the app goes back to the login.
- The email comes from the ID token (`fetchAuthSession`), no extra call to Cognito.
- `App` passes an `onLogout` down through `Home` and `Sidebar` to `UserMenu`.

## Out of scope

- Profile page, changing password, other menu items, logging out on other devices.

## Outcome

- User button (avatar, email) under the pill; "Sair" signs out and shows the login, and a reload stays logged out.
