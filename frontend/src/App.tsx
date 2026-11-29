import { useState, type FormEvent } from 'react'
import { Alert, Button, Container, Paper, PasswordInput, Stack, TextInput, Title } from '@mantine/core'
import AiChat from './components/AiChat.tsx'

export default function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [token, setToken] = useState('')

  // Cognito's own API, called directly: email + password in, ID token out.
  async function login(event: FormEvent) {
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

  if (!token) {
    return (
      <Container size="xs" py="xl">
        <Paper withBorder shadow="sm" p="lg" radius="md">
          <Title order={2} mb="md">laudo</Title>
          <form onSubmit={login}>
            <Stack>
              <TextInput label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <PasswordInput label="Senha" value={password} onChange={(e) => setPassword(e.target.value)} />
              {loginError && <Alert color="red">{loginError}</Alert>}
              <Button type="submit">Entrar</Button>
            </Stack>
          </form>
        </Paper>
      </Container>
    )
  }

  return <AiChat token={token} />
}
