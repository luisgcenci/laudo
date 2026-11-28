import { useState } from 'react'

export default function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [token, setToken] = useState('')
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  // Cognito's own API, called directly: email + password in, ID token out.
  async function login(event) {
    event.preventDefault()
    const response = await fetch('https://cognito-idp.eu-central-1.amazonaws.com/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-amz-json-1.1',
        'X-Amz-Target': 'AWSCognitoIdentityProviderService.InitiateAuth',
      },
      body: JSON.stringify({
        AuthFlow: 'USER_PASSWORD_AUTH',
        ClientId: import.meta.env.VITE_CLIENT_ID,
        AuthParameters: { USERNAME: email, PASSWORD: password },
      }),
    })
    const data = await response.json()
    if (data.AuthenticationResult) {
      setToken(data.AuthenticationResult.IdToken)
    } else {
      setLoginError('E-mail ou senha incorretos.')
    }
  }

  async function ask(event) {
    event.preventDefault()
    setLoading(true)
    setResult(null)
    const response = await fetch(import.meta.env.VITE_ASK_URL, {
      method: 'POST',
      headers: { Authorization: token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    })
    setResult(await response.json())
    setLoading(false)
  }

  if (!token) {
    return (
      <main>
        <h1>laudo</h1>
        <form onSubmit={login}>
          <p>
            <label>E-mail: <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          </p>
          <p>
            <label>Senha: <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
          </p>
          <button>Entrar</button>
        </form>
        {loginError && <p>{loginError}</p>}
      </main>
    )
  }

  return (
    <main>
      <h1>laudo</h1>
      <form onSubmit={ask}>
        <p>
          <label>Pergunta: <input value={question} onChange={(e) => setQuestion(e.target.value)} /></label>
        </p>
        <button disabled={loading}>Perguntar</button>
      </form>

      {loading && <p>Buscando nos seus arquivos...</p>}

      {result && (
        <>
          <p>{result.answer}</p>
          <ol>
            {result.citations.map((c, i) => (
              <li key={i}>
                <strong>{c.file}, p. {c.page ?? '?'}</strong>
                <blockquote>{c.excerpt}</blockquote>
              </li>
            ))}
          </ol>
        </>
      )}
    </main>
  )
}
