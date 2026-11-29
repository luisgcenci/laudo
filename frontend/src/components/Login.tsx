import { useState, type FormEvent } from 'react'
import { signIn } from 'aws-amplify/auth'
import { Alert, Button, Center, Paper, PasswordInput, Stack, TextInput } from '@mantine/core'

// Login card in the middle of the screen. Tells the parent when the login worked.
export default function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')

  async function login(event: FormEvent) {
    event.preventDefault()
    try {
      const { isSignedIn } = await signIn({
        username: email,
        password,
        options: { authFlowType: 'USER_PASSWORD_AUTH' }, // the only flow laudo-web allows
      })
      if (isSignedIn) onLogin()
      else setLoginError('E-mail ou senha incorretos.')
    } catch {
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
