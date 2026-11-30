import { useState } from 'react'
import { AppShell } from '@mantine/core'
import AiChat from './AiChat.tsx'
import Dados from './Dados.tsx'
import Sidebar, { type Page } from './Sidebar.tsx'

// The page after login: sidebar on the left, the open page (chat or files) in the main area.
export default function Home({ onLogout }: { onLogout: () => void }) {
  const [page, setPage] = useState<Page>('home')

  return (
    <AppShell navbar={{ width: 240, breakpoint: 'sm' }}>
      <AppShell.Navbar p="md">
        <Sidebar page={page} onPage={setPage} onLogout={onLogout} />
      </AppShell.Navbar>
      <AppShell.Main>
        {page === 'home' ? <AiChat /> : <Dados />}
      </AppShell.Main>
    </AppShell>
  )
}
