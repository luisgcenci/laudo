import { useState } from 'react'
import AiChat from './components/AiChat.tsx'
import ColorSchemeToggle from './components/ColorSchemeToggle.tsx'
import Login from './components/Login.tsx'

// Shows the login until there is an ID token, then the chat. The light/dark switch is on both.
export default function App() {
  const [token, setToken] = useState('')

  return (
    <>
      <ColorSchemeToggle />
      {token ? <AiChat token={token} /> : <Login onLogin={setToken} />}
    </>
  )
}
