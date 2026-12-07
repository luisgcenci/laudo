import { Divider, NavLink, ScrollArea, Stack, Text } from '@mantine/core'
import { IconDatabase, IconHome, IconPlus } from '@tabler/icons-react'
import ColorSchemeToggle from './ColorSchemeToggle.tsx'
import UserMenu from './UserMenu.tsx'

export type Page = 'home' | 'dados'
// One saved conversation, as GET /conversations lists it (see the conversations-api spec).
export type Conversation = { id: string; title: string; updated_at: string }

// Left nav bar. Pages at the top, then the saved conversations (scrolling when long), settings at the bottom with
// the user menu last.
export default function Sidebar({ page, onPage, conversations, openId, busy, onOpen, onNew, onLogout }: {
  page: Page
  onPage: (page: Page) => void
  conversations: Conversation[]
  // The conversation shown in the chat, highlighted in the list.
  openId: string | null
  // True while an answer is loading: switching conversations is disabled.
  busy: boolean
  onOpen: (id: string) => void
  onNew: () => void
  onLogout: () => void
}) {
  return (
    <Stack h="100%">
      <Stack gap={4}>
        <NavLink label="Home" leftSection={<IconHome size={16} />} active={page === 'home'} onClick={() => onPage('home')} />
        <NavLink label="Dados" leftSection={<IconDatabase size={16} />} active={page === 'dados'} onClick={() => onPage('dados')} />
      </Stack>
      <Text size="xs" c="dimmed" fw={500}>Conversas</Text>
      <NavLink label="Nova conversa" leftSection={<IconPlus size={16} />} disabled={busy} onClick={onNew} />
      {/* minHeight 0 lets the list shrink and scroll instead of pushing the settings off the page. */}
      <ScrollArea style={{ flex: 1, minHeight: 0 }}>
        {conversations.map((c) => (
          // noWrap cuts a long title with "…".
          <NavLink key={c.id} label={c.title} noWrap active={c.id === openId} disabled={busy} onClick={() => onOpen(c.id)} />
        ))}
      </ScrollArea>
      <Stack>
        <ColorSchemeToggle />
        <Divider />
        <UserMenu onLogout={onLogout} />
      </Stack>
    </Stack>
  )
}
