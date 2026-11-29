import { AppShell } from '@mantine/core'
import AiChat from './AiChat.tsx'
import Sidebar from './Sidebar.tsx'

// The page after login: sidebar on the left, chat in the main area.
export default function Home() {
  return (
    <AppShell navbar={{ width: 240, breakpoint: 'sm' }}>
      <AppShell.Navbar p="md">
        <Sidebar />
      </AppShell.Navbar>
      <AppShell.Main>
        <AiChat />
      </AppShell.Main>
    </AppShell>
  )
}
