import { useState } from 'react'
import { ActionIcon, Button, Divider, Group, Menu, Modal, NavLink, ScrollArea, Stack, Text } from '@mantine/core'
import { IconDatabase, IconDots, IconHome, IconPlus, IconTrash } from '@tabler/icons-react'
import ColorSchemeToggle from './ColorSchemeToggle.tsx'
import UserMenu from './UserMenu.tsx'

export type Page = 'home' | 'dados'
// One saved conversation, as GET /conversations lists it (see the conversations-api spec).
export type Conversation = { id: string; title: string; updated_at: string }

// Left nav bar. Pages at the top, then the saved conversations (scrolling when long), settings at the bottom with
// the user menu last.
export default function Sidebar({ page, onPage, conversations, openId, busy, onOpen, onNew, onDelete, onLogout }: {
  page: Page
  onPage: (page: Page) => void
  conversations: Conversation[]
  // The conversation shown in the chat, highlighted in the list.
  openId: string | null
  // True while an answer is loading: switching conversations is disabled.
  busy: boolean
  onOpen: (id: string) => void
  onNew: () => void
  onDelete: (id: string) => void
  onLogout: () => void
}) {
  // The row under the pointer: its "⋯" button shows (the open conversation's always shows).
  const [hovered, setHovered] = useState<string | null>(null)
  // The row whose menu is open, so its "⋯" stays while the pointer is on the menu.
  const [menuFor, setMenuFor] = useState<string | null>(null)
  // The conversation waiting for "Apagar" to be confirmed; null while the confirmation is closed.
  const [toDelete, setToDelete] = useState<Conversation | null>(null)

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
          <NavLink
            key={c.id}
            label={c.title}
            noWrap
            active={c.id === openId}
            disabled={busy}
            onClick={() => onOpen(c.id)}
            onMouseEnter={() => setHovered(c.id)}
            onMouseLeave={() => setHovered(null)}
            rightSection={(c.id === hovered || c.id === openId || c.id === menuFor) && (
              <Menu onOpen={() => setMenuFor(c.id)} onClose={() => setMenuFor(null)} disabled={busy}>
                <Menu.Target>
                  {/* stopPropagation: a click on "⋯" or in the menu shouldn't also open the conversation (React
                      passes clicks in the menu up to the row, even though the menu is drawn elsewhere). */}
                  <ActionIcon variant="subtle" size="sm" color="gray" onClick={(e) => e.stopPropagation()}>
                    <IconDots size={16} />
                  </ActionIcon>
                </Menu.Target>
                <Menu.Dropdown onClick={(e) => e.stopPropagation()}>
                  <Menu.Item color="red" leftSection={<IconTrash size={14} />} onClick={() => setToDelete(c)}>
                    Apagar
                  </Menu.Item>
                </Menu.Dropdown>
              </Menu>
            )}
          />
        ))}
      </ScrollArea>
      <Modal opened={toDelete !== null} onClose={() => setToDelete(null)} title="Apagar conversa?" centered>
        <Text size="sm">Isso não pode ser desfeito.</Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={() => setToDelete(null)}>Cancelar</Button>
          <Button color="red" onClick={() => { onDelete(toDelete!.id); setToDelete(null) }}>Apagar</Button>
        </Group>
      </Modal>
      <Stack>
        <ColorSchemeToggle />
        <Divider />
        <UserMenu onLogout={onLogout} />
      </Stack>
    </Stack>
  )
}
