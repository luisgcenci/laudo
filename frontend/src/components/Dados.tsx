import { useEffect, useRef, useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { Button, FileButton, Group, Loader, Modal, Progress, Stack, Text, Title } from '@mantine/core'
import { IconFile, IconFileTypePdf, IconUpload } from '@tabler/icons-react'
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

  // Same token as /ask; Amplify refreshes it first if it has expired.
  async function idToken() {
    const session = await fetchAuthSession()
    return session.tokens!.idToken!.toString()
  }

  // The files and the storage used; called on open and again after an upload.
  async function load() {
    const response = await fetch(import.meta.env.VITE_DOCUMENTS_URL, { headers: { Authorization: await idToken() } })
    const body = await response.json()
    setDocuments(body.documents)
    setStorage({ used_bytes: body.used_bytes, max_bytes: body.max_bytes })
  }

  useEffect(() => {
    load()
  }, [])

  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The picked file waiting for "Substituir" to be confirmed; null while the confirmation is closed.
  const [toReplace, setToReplace] = useState<File | null>(null)
  // Clears the hidden file input, so picking the same file again still counts as a change.
  const resetPicker = useRef<() => void>(null)

  function pick(file: File | null) {
    resetPicker.current?.()
    if (!file) return
    if (documents!.some((doc) => doc.name === file.name)) setToReplace(file)
    else upload(file)
  }

  // Gets a form from POST /documents/upload (see the documents-api spec), then posts the file with it straight to S3.
  async function upload(file: File) {
    setToReplace(null)
    setError(null)
    setUploading(true)
    try {
      const response = await fetch(`${import.meta.env.VITE_DOCUMENTS_URL}/upload`, {
        method: 'POST',
        headers: { Authorization: await idToken(), 'content-type': 'application/json' },
        body: JSON.stringify({ name: file.name, size: file.size }),
      })
      if (response.status === 413) return setError('Não há espaço suficiente para este arquivo.')
      if (response.status === 400) return setError('Apenas arquivos PDF.')
      if (!response.ok) throw new Error()
      const form = await response.json()
      // The signed fields first, the file last: S3 ignores anything after the file.
      const data = new FormData()
      for (const [key, value] of Object.entries(form.fields)) data.append(key, value as string)
      data.append('file', file)
      const s3 = await fetch(form.url, { method: 'POST', body: data })
      if (!s3.ok) throw new Error()
      await load()
    } catch {
      setError('Não foi possível enviar o arquivo.')
    } finally {
      setUploading(false)
    }
  }

  // The file open in the viewer, or null when it's closed.
  const [viewer, setViewer] = useState<{ name: string; url: string } | null>(null)

  async function open(name: string) {
    setViewer({ name, url: await documentUrl(name) })
  }

  if (documents === null || storage === null) return <Loader m="md" size="sm" />

  const { used_bytes, max_bytes } = storage

  return (
    <>
      {/* Header: the page title, and the upload button on the right. */}
      <Group px="md" pt="md" justify="space-between">
        <Title order={3}>Dados</Title>
        <FileButton onChange={pick} accept="application/pdf" resetRef={resetPicker}>
          {(props) => (
            <Button {...props} size="sm" variant="light" leftSection={<IconUpload size={16} />} loading={uploading}>
              Enviar PDF
            </Button>
          )}
        </FileButton>
      </Group>

      {/* How much of the 10 GB cap is used. At least 1% filled once anything is stored, so a small total isn't an
          empty-looking bar. */}
      <Stack px="md" pt="xs" gap={6} maw={360}>
        <Progress size="md" value={used_bytes > 0 ? Math.max((used_bytes / max_bytes) * 100, 1) : 0} />
        <Text size="xs" c="dimmed">
          {gb(used_bytes)} GB usados de {gb(max_bytes)} GB · {gb(max_bytes - used_bytes)} GB livres
        </Text>
        {error && <Text size="sm" c="red">{error}</Text>}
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

      <Modal opened={toReplace !== null} onClose={() => setToReplace(null)} title="Substituir arquivo?" centered>
        <Text size="sm">Já existe um arquivo {toReplace?.name}. Enviar este vai substituí-lo.</Text>
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={() => setToReplace(null)}>Cancelar</Button>
          <Button onClick={() => upload(toReplace!)}>Substituir</Button>
        </Group>
      </Modal>
    </>
  )
}
