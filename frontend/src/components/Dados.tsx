import { useEffect, useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { Group, Loader, Progress, Stack, Text } from '@mantine/core'
import { IconFile, IconFileTypePdf } from '@tabler/icons-react'
import DocumentViewer, { documentUrl } from './DocumentViewer'

// What GET /documents returns (see the documents-api spec).
type Document = { name: string }
type Storage = { used_bytes: number; max_bytes: number }

// Bytes as GB (1024³), the Brazilian way: 1288490189 → "1,2".
function gb(bytes: number) {
  return (bytes / 1024 ** 3).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

// The files page: every file in the documents bucket as an icon with its name, like a file explorer.
export default function Dados() {
  const [documents, setDocuments] = useState<Document[] | null>(null)
  const [storage, setStorage] = useState<Storage | null>(null)

  useEffect(() => {
    async function load() {
      // Same token as /ask; Amplify refreshes it first if it has expired.
      const session = await fetchAuthSession()
      const token = session.tokens!.idToken!.toString()
      const response = await fetch(import.meta.env.VITE_DOCUMENTS_URL, { headers: { Authorization: token } })
      const body = await response.json()
      setDocuments(body.documents)
      setStorage({ used_bytes: body.used_bytes, max_bytes: body.max_bytes })
    }
    load()
  }, [])

  // The file open in the viewer, or null when it's closed.
  const [viewer, setViewer] = useState<{ name: string; url: string } | null>(null)

  async function open(name: string) {
    setViewer({ name, url: await documentUrl(name) })
  }

  if (documents === null || storage === null) return <Loader m="md" size="sm" />

  const { used_bytes, max_bytes } = storage

  return (
    <>
      {/* How much of the 10 GB cap is used, above the files. */}
      <Stack px="md" pt="md" gap={4} maw={400}>
        <Progress value={(used_bytes / max_bytes) * 100} />
        <Text size="sm" c="dimmed">
          {gb(used_bytes)} GB usados de {gb(max_bytes)} GB · {gb(max_bytes - used_bytes)} GB livres
        </Text>
      </Stack>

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

      <DocumentViewer viewer={viewer} onClose={() => setViewer(null)} />
    </>
  )
}
