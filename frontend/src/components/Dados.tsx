import { useEffect, useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { Group, Loader, Modal, Stack, Text } from '@mantine/core'
import { IconFile, IconFileTypePdf } from '@tabler/icons-react'

// What GET /documents returns (see the documents-api spec).
type Document = { name: string }

// The files page: every file in the documents bucket as an icon with its name, like a file explorer.
export default function Dados() {
  const [documents, setDocuments] = useState<Document[] | null>(null)

  useEffect(() => {
    async function load() {
      // Same token as /ask; Amplify refreshes it first if it has expired.
      const session = await fetchAuthSession()
      const token = session.tokens!.idToken!.toString()
      const response = await fetch(import.meta.env.VITE_DOCUMENTS_URL, { headers: { Authorization: token } })
      setDocuments((await response.json()).documents)
    }
    load()
  }, [])

  // The file open in the viewer, or null when it's closed.
  const [viewer, setViewer] = useState<{ name: string; url: string } | null>(null)

  async function open(name: string) {
    const session = await fetchAuthSession()
    const token = session.tokens!.idToken!.toString()
    const response = await fetch(`${import.meta.env.VITE_DOCUMENTS_URL}/${encodeURIComponent(name)}`, {
      headers: { Authorization: token },
    })
    setViewer({ name, url: (await response.json()).url })
  }

  if (documents === null) return <Loader m="md" size="sm" />

  return (
    <>
      {/* Fixed-width tiles that wrap from the top left, like a file explorer. */}
      <Group p="md" gap="lg" align="flex-start">
        {documents.map((doc) => (
          <Stack key={doc.name} w={110} align="center" gap={4} style={{ cursor: 'pointer' }} onClick={() => open(doc.name)}>
            {doc.name.toLowerCase().endsWith('.pdf')
              ? <IconFileTypePdf size={56} stroke={1.2} color="var(--mantine-color-red-6)" />
              : <IconFile size={56} stroke={1.2} />}
            <Text size="sm" ta="center" lineClamp={2} style={{ wordBreak: 'break-word' }}>{doc.name}</Text>
          </Stack>
        ))}
      </Group>

      {/* The browser's own PDF viewer, inside the app. */}
      <Modal opened={viewer !== null} onClose={() => setViewer(null)} title={viewer?.name} size="90%">
        <iframe src={viewer?.url} title={viewer?.name} style={{ width: '100%', height: '80vh', border: 0 }} />
      </Modal>
    </>
  )
}
