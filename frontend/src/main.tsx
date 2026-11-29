import { createRoot } from 'react-dom/client'
import { createTheme, MantineProvider } from '@mantine/core'
import { Amplify } from 'aws-amplify'
import '@mantine/core/styles.css'
import App from './App.tsx'

// Only Amplify's auth is used: it talks to the laudo pool and keeps the tokens in localStorage.
Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_USER_POOL_ID,
      userPoolClientId: import.meta.env.VITE_CLIENT_ID,
    },
  },
})

// Mantine shows the default arrow cursor on buttons and switches unless told otherwise.
const theme = createTheme({ cursorType: 'pointer' })

createRoot(document.getElementById('root')!).render(
  <MantineProvider theme={theme} defaultColorScheme="auto">
    <App />
  </MantineProvider>
)
