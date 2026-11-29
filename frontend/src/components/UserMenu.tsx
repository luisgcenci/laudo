import { useEffect, useState } from 'react'
import { fetchAuthSession, signOut } from 'aws-amplify/auth'
import { Avatar, Group, Menu, Text, UnstyledButton } from '@mantine/core'
import { IconChevronUp, IconLogout } from '@tabler/icons-react'

// Bottom of the sidebar: who is logged in, and "Sair".
export default function UserMenu({ onLogout }: { onLogout: () => void }) {
  const [email, setEmail] = useState('')

  // The email is already inside the ID token Amplify keeps.
  useEffect(() => {
    fetchAuthSession().then((session) => setEmail(String(session.tokens?.idToken?.payload.email ?? '')))
  }, [])

  async function logout() {
    await signOut() // clears the stored tokens
    onLogout()
  }

  return (
    <Menu position="top-start" width="target">
      <Menu.Target>
        <UnstyledButton w="100%">
          <Group gap="sm" wrap="nowrap">
            <Avatar radius="xl" size="sm" color="indigo">{email.charAt(0).toUpperCase()}</Avatar>
            <Text size="sm" truncate style={{ flex: 1, minWidth: 0 }}>{email}</Text>
            <IconChevronUp size={14} />
          </Group>
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconLogout size={14} />} onClick={logout}>Sair</Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}
