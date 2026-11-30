import { Divider, NavLink, Stack } from '@mantine/core'
import { IconDatabase, IconHome } from '@tabler/icons-react'
import ColorSchemeToggle from './ColorSchemeToggle.tsx'
import UserMenu from './UserMenu.tsx'

export type Page = 'home' | 'dados'

// Left nav bar. Pages at the top; settings at the bottom, with the user menu last.
export default function Sidebar({ page, onPage, onLogout }: {
  page: Page
  onPage: (page: Page) => void
  onLogout: () => void
}) {
  return (
    <Stack h="100%" justify="space-between">
      <Stack gap={4}>
        <NavLink label="Home" leftSection={<IconHome size={16} />} active={page === 'home'} onClick={() => onPage('home')} />
        <NavLink label="Dados" leftSection={<IconDatabase size={16} />} active={page === 'dados'} onClick={() => onPage('dados')} />
      </Stack>
      <Stack>
        <ColorSchemeToggle />
        <Divider />
        <UserMenu onLogout={onLogout} />
      </Stack>
    </Stack>
  )
}
