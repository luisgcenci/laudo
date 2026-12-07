import { useEffect, useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { AppShell } from '@mantine/core'
import AiChat, { type AskResponse, type Turn } from './AiChat.tsx'
import Dados from './Dados.tsx'
import Sidebar, { type Conversation, type Page } from './Sidebar.tsx'

// The ID token for the API; Amplify refreshes it first if it has expired.
async function token() {
  const session = await fetchAuthSession()
  return session.tokens!.idToken!.toString()
}

// The page after login: sidebar on the left, the open page (chat or files) in the main area. The open conversation
// and the list of saved ones live here, so the chat survives switching to Dados and the sidebar can change it.
export default function Home({ onLogout }: { onLogout: () => void }) {
  const [page, setPage] = useState<Page>('home')
  const [turns, setTurns] = useState<Turn[]>([])
  // The question waiting for its answer, or null when nothing is loading.
  const [pending, setPending] = useState<string | null>(null)
  // The open conversation's saved id; null for a new one until its first answer.
  const [conversationId, setConversationId] = useState<string | null>(null)
  // The saved conversations for the sidebar, latest message first (GET /conversations).
  const [conversations, setConversations] = useState<Conversation[]>([])

  async function loadConversations() {
    const response = await fetch(import.meta.env.VITE_CONVERSATIONS_URL, { headers: { Authorization: await token() } })
    setConversations((await response.json()).conversations)
  }

  useEffect(() => {
    loadConversations()
  }, [])

  async function ask(question: string) {
    setPending(question)
    const response = await fetch(import.meta.env.VITE_ASK_URL, {
      method: 'POST',
      headers: { Authorization: await token(), 'Content-Type': 'application/json' },
      // Only the id: the backend reads the earlier turns from the saved conversation.
      body: JSON.stringify({ question, conversation_id: conversationId }),
    })
    const { conversation_id, ...result }: AskResponse & { conversation_id: string } = await response.json()
    setConversationId(conversation_id)
    setTurns([...turns, { question, ...result }])
    setPending(null)
    // This conversation now has the latest message: a new one appears in the list, an old one moves to the top.
    loadConversations()
  }

  async function openConversation(id: string) {
    const response = await fetch(`${import.meta.env.VITE_CONVERSATIONS_URL}/${id}`, {
      headers: { Authorization: await token() },
    })
    setTurns((await response.json()).turns)
    setConversationId(id)
    setPage('home')
  }

  async function deleteConversation(id: string) {
    await fetch(`${import.meta.env.VITE_CONVERSATIONS_URL}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: await token() },
    })
    // Deleting the conversation on screen leaves an empty chat, as after "Nova conversa".
    if (id === conversationId) {
      setTurns([])
      setConversationId(null)
    }
    loadConversations()
  }

  function newConversation() {
    setTurns([])
    setConversationId(null)
    setPage('home')
  }

  return (
    <AppShell navbar={{ width: 240, breakpoint: 'sm' }}>
      <AppShell.Navbar p="md">
        <Sidebar
          page={page}
          onPage={setPage}
          conversations={conversations}
          openId={conversationId}
          // Switching while an answer loads would put that answer in the wrong conversation.
          busy={!!pending}
          onOpen={openConversation}
          onNew={newConversation}
          onDelete={deleteConversation}
          onLogout={onLogout}
        />
      </AppShell.Navbar>
      <AppShell.Main>
        {page === 'home' ? <AiChat turns={turns} pending={pending} onAsk={ask} /> : <Dados />}
      </AppShell.Main>
    </AppShell>
  )
}
