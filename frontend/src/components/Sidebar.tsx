import { Divider, Stack } from '@mantine/core'
import ColorSchemeToggle from './ColorSchemeToggle.tsx'
import UserMenu from './UserMenu.tsx'

// Left nav bar. Settings sit at the bottom, with the user menu last.
export default function Sidebar({ onLogout }: { onLogout: () => void }) {
  return (
    <Stack h="100%" justify="flex-end">
      <ColorSchemeToggle />
      <Divider />
      <UserMenu onLogout={onLogout} />
    </Stack>
  )
}
