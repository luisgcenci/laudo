import { useState, type FormEvent } from 'react'
import { Alert, Button, Center, Paper, PasswordInput, Stack, TextInput } from '@mantine/core'

// Login card in the middle of the screen. Hands the ID token to the parent when it works.
export default function Login({ onLogin }: { onLogin: (idToken: string) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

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
      onLogin(data.AuthenticationResult.IdToken)
    } else {
      setLoginError('E-mail ou senha incorretos.')
    }
  }

  return (
    <Center h="100vh">
      <Paper withBorder shadow="sm" p="lg" radius="md" w={360}>
        <form onSubmit={login}>
          <Stack>
            <TextInput label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <PasswordInput label="Senha" value={password} onChange={(e) => setPassword(e.target.value)} />
            {loginError && <Alert color="red">{loginError}</Alert>}
            <Button type="submit">Entrar</Button>
          </Stack>
        </form>
      </Paper>
    </Center>
  )
}
