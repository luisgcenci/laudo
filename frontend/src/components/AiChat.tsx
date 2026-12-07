import { useEffect, useRef, useState, type SyntheticEvent } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { ActionIcon, Anchor, Box, Button, Container, Group, Loader, Paper, Stack, Text, Textarea } from '@mantine/core'
import DocumentViewer, { documentUrl } from './DocumentViewer'

// What POST /ask returns (see the ask-lambda spec).
type Citation = { file: string; page: number | null; excerpt: string }
type AskResponse = { answer: string; citations: Citation[] }
// One question and its answer in the conversation.
type Turn = { question: string } & AskResponse

// The ask page: the conversation on top, question input at the bottom.
export default function AiChat() {
  const [question, setQuestion] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  // The question waiting for its answer, or null when nothing is loading.
  const [pending, setPending] = useState<string | null>(null)
  // The saved conversation's id, from the first answer on; null until then and after "Nova conversa".
  const [conversationId, setConversationId] = useState<string | null>(null)
  // The newest turn (or the pending question), to scroll to.
  const last = useRef<HTMLDivElement>(null)
  // The cited file open in the viewer, or null when it's closed.
  const [viewer, setViewer] = useState<{ name: string; url: string } | null>(null)

  // #page=N makes the browser's PDF viewer open at that page; no page opens at page 1.
  async function open(c: Citation) {
    setViewer({ name: c.file, url: `${await documentUrl(c.file)}#page=${c.page ?? 1}` })
  }

  // Called from the form submit (arrow) and from Enter in the textarea.
  async function ask(event: SyntheticEvent) {
    event.preventDefault()
    const asked = question
    setQuestion('')
    setPending(asked)
    // Amplify returns the stored ID token, refreshed first if it has expired.
    const session = await fetchAuthSession()
    const token = session.tokens!.idToken!.toString()
    const response = await fetch(import.meta.env.VITE_ASK_URL, {
      method: 'POST',
      headers: { Authorization: token, 'Content-Type': 'application/json' },
      // Earlier turns without their citations: the backend only needs the text to understand a follow-up.
      body: JSON.stringify({
        question: asked,
        history: turns.map((t) => ({ question: t.question, answer: t.answer })),
        conversation_id: conversationId,
      }),
    })
    const { conversation_id, ...result }: AskResponse & { conversation_id: string } = await response.json()
    setConversationId(conversation_id)
    setTurns([...turns, { question: asked, ...result }])
    setPending(null)
  }

  // Scroll to the newest question when it's sent and when its answer arrives. "start" keeps a long answer's
  // question in view; a short one just ends at the bottom.
  useEffect(() => {
    last.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [turns, pending])

  return (
    <Box h="100vh" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Scrolls the full width of the main area, so the scrollbar sits at its edge, away from the text. */}
      <Box style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        {/* mt="auto" keeps a short conversation at the bottom, next to the input, like other chats. */}
        <Container size="sm" w="100%" mt="auto" pt="md">
          <Stack>
            {turns.map((turn, i) => (
              <Stack key={i} ref={i === turns.length - 1 && !pending ? last : undefined}>
                <Question text={turn.question} />
                <Paper withBorder p="md">
                  <Text>{turn.answer}</Text>
                </Paper>
                {/* One link per file + page: the same page cited twice shows once. */}
                <Stack gap={4}>
                  {[...new Map(turn.citations.map((c) => [`${c.file}|${c.page}`, c])).values()].map((c) => (
                    <Anchor key={`${c.file}|${c.page}`} size="sm" onClick={() => open(c)}>
                      {c.file}, p. {c.page ?? '?'}
                    </Anchor>
                  ))}
                </Stack>
              </Stack>
            ))}

            {pending && (
              <Stack ref={last}>
                <Question text={pending} />
                <Group>
                  <Loader size="sm" />
                  <Text>Buscando nos seus arquivos...</Text>
                </Group>
              </Stack>
            )}
          </Stack>
        </Container>
      </Box>

      <Container size="sm" w="100%" pb="md">
        {/* Empties the conversation, so the next question goes with no history and starts a new saved one.
            Disabled while loading: the answer would be added to the old turns and bring them back. */}
        {turns.length > 0 && (
          <Group justify="flex-end" pt="xs">
            <Button variant="subtle" size="xs" disabled={!!pending} onClick={() => { setTurns([]); setConversationId(null) }}>
              Nova conversa
            </Button>
          </Group>
        )}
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
              if (e.key === 'Enter' && !e.shiftKey && !pending) ask(e)
            }}
            rightSection={
              <ActionIcon type="submit" radius="xl" disabled={!!pending}>↑</ActionIcon>
            }
          />
        </form>
      </Container>

      <DocumentViewer viewer={viewer} onClose={() => setViewer(null)} />
    </Box>
  )
}

// The user's question, as a bubble on the right.
function Question({ text }: { text: string }) {
  return (
    <Group justify="flex-end">
      <Paper p="sm" radius="lg" bg="var(--mantine-color-default-hover)" maw="80%">
        <Text style={{ whiteSpace: 'pre-wrap' }}>{text}</Text>
      </Paper>
    </Group>
  )
}
