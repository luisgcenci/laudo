import { useEffect, useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import Home from './components/Home.tsx'
import Login from './components/Login.tsx'

// Shows the login until there is a session, then the home page.
export default function App() {
  // null until we know whether a session was kept from a previous visit.
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)

  useEffect(() => {
    fetchAuthSession().then((session) => setLoggedIn(session.tokens !== undefined))
  }, [])

  if (loggedIn === null) return null

  return loggedIn ? <Home onLogout={() => setLoggedIn(false)} /> : <Login onLogin={() => setLoggedIn(true)} />
}
