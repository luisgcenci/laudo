import { useEffect, useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import AiChat from './components/AiChat.tsx'
import ColorSchemeToggle from './components/ColorSchemeToggle.tsx'
import Login from './components/Login.tsx'

// Shows the login until there is a session, then the chat. The light/dark switch is on both.
export default function App() {
  // null until we know whether a session was kept from a previous visit.
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)

  useEffect(() => {
    fetchAuthSession().then((session) => setLoggedIn(session.tokens !== undefined))
  }, [])

  if (loggedIn === null) return null

  return (
    <>
      <ColorSchemeToggle />
      {loggedIn ? <AiChat /> : <Login onLogin={() => setLoggedIn(true)} />}
    </>
  )
}
