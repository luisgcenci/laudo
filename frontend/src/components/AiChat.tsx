import { useState, type SyntheticEvent } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { ActionIcon, Box, Card, Container, Group, Loader, Paper, Stack, Text, Textarea } from '@mantine/core'

// What POST /ask returns (see the ask-lambda spec).
type Citation = { file: string; page: number | null; excerpt: string }
type AskResponse = { answer: string; citations: Citation[] }

// The ask page: answer area on top, question input at the bottom.
export default function AiChat() {
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<AskResponse | null>(null)
  const [loading, setLoading] = useState(false)

  // Called from the form submit (arrow) and from Enter in the textarea.
  async function ask(event: SyntheticEvent) {
    event.preventDefault()
    setLoading(true)
    setResult(null)
    // Amplify returns the stored ID token, refreshed first if it has expired.
    const session = await fetchAuthSession()
    const token = session.tokens!.idToken!.toString()
    const response = await fetch(import.meta.env.VITE_ASK_URL, {
      method: 'POST',
      headers: { Authorization: token, 'Content-Type': 'application/json' },
      body: JSON.stringify({ question }),
    })
    setResult(await response.json())
    setLoading(false)
  }

  return (
    <Container size="sm" h="100vh" py="md" style={{ display: 'flex', flexDirection: 'column' }}>
      <Box style={{ flex: 1, overflowY: 'auto' }}>
        {loading && (
          <Group>
            <Loader size="sm" />
            <Text>Buscando nos seus arquivos...</Text>
          </Group>
        )}

        {result && (
          <Stack>
            <Paper withBorder p="md">
              <Text>{result.answer}</Text>
            </Paper>
            {result.citations.map((c, i) => (
              <Card withBorder key={i}>
                <Text fw={600}>[{i + 1}] {c.file}, p. {c.page ?? '?'}</Text>
                <Text size="sm" c="dimmed" mt="xs">{c.excerpt}</Text>
              </Card>
            ))}
          </Stack>
        )}
      </Box>

      <form onSubmit={ask}>
        <Textarea
          pt="md"
          autosize
          minRows={2}
          maxRows={8}
          placeholder="Pergunte sobre seus arquivos"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          // Enter sends; Shift+Enter falls through and adds a new line.
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !loading) ask(e)
          }}
          rightSection={
            <ActionIcon type="submit" radius="xl" disabled={loading}>↑</ActionIcon>
          }
        />
      </form>
    </Container>
  )
}
