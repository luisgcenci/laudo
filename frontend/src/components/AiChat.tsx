import { useState, type SyntheticEvent } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { ActionIcon, Anchor, Box, Container, Group, Loader, Paper, Stack, Text, Textarea } from '@mantine/core'
import DocumentViewer, { documentUrl } from './DocumentViewer'

// What POST /ask returns (see the ask-lambda spec).
type Citation = { file: string; page: number | null; excerpt: string }
type AskResponse = { answer: string; citations: Citation[] }

// The ask page: answer area on top, question input at the bottom.
export default function AiChat() {
  const [question, setQuestion] = useState('')
  const [result, setResult] = useState<AskResponse | null>(null)
  const [loading, setLoading] = useState(false)
  // The cited file open in the viewer, or null when it's closed.
  const [viewer, setViewer] = useState<{ name: string; url: string } | null>(null)

  // #page=N makes the browser's PDF viewer open at that page; no page opens at page 1.
  async function open(c: Citation) {
    setViewer({ name: c.file, url: `${await documentUrl(c.file)}#page=${c.page ?? 1}` })
  }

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
            {/* One link per file + page: the same page cited twice shows once. */}
            <Stack gap={4}>
              {[...new Map(result.citations.map((c) => [`${c.file}|${c.page}`, c])).values()].map((c) => (
                <Anchor key={`${c.file}|${c.page}`} size="sm" onClick={() => open(c)}>
                  {c.file}, p. {c.page ?? '?'}
                </Anchor>
              ))}
            </Stack>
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

      <DocumentViewer viewer={viewer} onClose={() => setViewer(null)} />
    </Container>
  )
}
