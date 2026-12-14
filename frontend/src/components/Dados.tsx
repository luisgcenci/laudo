import { useEffect, useRef, useState } from 'react'
import { fetchAuthSession } from 'aws-amplify/auth'
import { Alert, Button, FileButton, Group, Loader, Modal, Progress, SegmentedControl, Stack, Text, Title, Tooltip } from '@mantine/core'
import { IconFile, IconFileTypePdf, IconRefresh, IconSparkles, IconUpload } from '@tabler/icons-react'
import DocumentViewer, { documentUrl } from './DocumentViewer'

// What GET /documents returns (see the documents-api spec).
type Status = 'processing' | 'pending' | 'ready'
type Document = { name: string; status: Status }

// The label under a file that isn't ready yet; ready files show nothing extra, which keeps a big grid calm.
const LABEL: Record<'processing' | 'pending', { text: string; color: string }> = {
  processing: { text: 'Processando…', color: 'dimmed' },
  pending: { text: 'Aguardando sincronização', color: 'yellow.6' },
}
type Storage = { used_bytes: number; max_bytes: number }

// Bytes as GB (1024³), the Brazilian way: 1288490189 → "1,2".
function gb(bytes: number) {
  return (bytes / 1024 ** 3).toLocaleString('pt-BR', { maximumFractionDigits: 2 })
}

// The files page: every file in the documents bucket as an icon with its name, like a file explorer.
export default function Dados() {
  const [documents, setDocuments] = useState<Document[] | null>(null)
  const [storage, setStorage] = useState<Storage | null>(null)
  // True while an ingestion job runs in Bedrock, as of the last load.
  const [syncing, setSyncing] = useState(false)
  // Which files the grid shows: all, or only those not ready yet with one status.
  const [filter, setFilter] = useState<'all' | 'processing' | 'pending'>('all')

  // Same token as /ask; Amplify refreshes it first if it has expired.
  async function idToken() {
    const session = await fetchAuthSession()
    return session.tokens!.idToken!.toString()
  }

  // The files, their status and the storage used; called on open, after an upload or a sync, and by "Atualizar".
  // Never on a timer: each load lists the whole bucket.
  async function load() {
    const response = await fetch(import.meta.env.VITE_DOCUMENTS_URL, { headers: { Authorization: await idToken() } })
    const body = await response.json()
    setDocuments(body.documents)
    setStorage({ used_bytes: body.used_bytes, max_bytes: body.max_bytes })
    setSyncing(body.syncing)
  }

  useEffect(() => {
    load()
  }, [])

  // Starts an ingestion job (POST /documents/sync). On 202 it shows "Indexando…" right away, without another load.
  // A 409 means one is already running: the reload shows it.
  async function sync() {
    setError(null)
    const response = await fetch(`${import.meta.env.VITE_DOCUMENTS_URL}/sync`, {
      method: 'POST',
      headers: { Authorization: await idToken() },
    })
    if (response.ok) return setSyncing(true)
    if (response.status !== 409) setError('Não foi possível sincronizar.')
    await load()
  }

  // The button's text while a batch goes up ("Enviando 3 de 20"); null when nothing is being sent.
  const [sending, setSending] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The picked files waiting for "Substituir" to be confirmed; null while the confirmation is closed.
  const [toReplace, setToReplace] = useState<File[] | null>(null)
  // Clears the hidden file input, so picking the same files again still counts as a change.
  const resetPicker = useRef<() => void>(null)

  function pick(files: File[]) {
    resetPicker.current?.()
    if (files.length === 0) return
    if (files.some((file) => documents!.some((doc) => doc.name === file.name))) setToReplace(files)
    else upload(files)
  }

  // Gets a form per file from POST /documents/upload (see the documents-api spec), then posts each file with its form
  // straight to S3, one after the other. The API checks the whole batch first, so a 400/413/409 sends nothing.
  async function upload(files: File[]) {
    setToReplace(null)
    setError(null)
    setSending(`Enviando 0 de ${files.length}`)
    try {
      const response = await fetch(`${import.meta.env.VITE_DOCUMENTS_URL}/upload`, {
        method: 'POST',
        headers: { Authorization: await idToken(), 'content-type': 'application/json' },
        body: JSON.stringify({ files: files.map((file) => ({ name: file.name, size: file.size })) }),
      })
      if (response.status === 413) return setError('Não há espaço suficiente para estes arquivos.')
      if (response.status === 400) return setError('Apenas arquivos .pdf.')
      if (response.status === 409) return setError('Aguarde o processamento terminar.')
      if (!response.ok) throw new Error()
      // Same order as the files sent.
      const { forms } = await response.json()
      for (const [i, file] of files.entries()) {
        setSending(`Enviando ${i + 1} de ${files.length}`)
        // The signed fields first, the file last: S3 ignores anything after the file.
        const data = new FormData()
        for (const [key, value] of Object.entries(forms[i].fields)) data.append(key, value as string)
        data.append('file', file)
        const s3 = await fetch(forms[i].url, { method: 'POST', body: data })
        if (!s3.ok) throw new Error()
      }
    } catch {
      setError('Não foi possível enviar os arquivos.')
    } finally {
      setSending(null)
      // Once per batch; also shows the files already sent when one failed midway.
      await load()
    }
  }

  // The file open in the viewer, or null when it's closed.
  const [viewer, setViewer] = useState<{ name: string; url: string } | null>(null)

  async function open(name: string) {
    setViewer({ name, url: await documentUrl(name) })
  }

  if (documents === null || storage === null) return <Loader m="md" size="sm" />

  const { used_bytes, max_bytes } = storage
  const count = (status: Status) => documents.filter((doc) => doc.status === status).length
  // Why "Sincronizar com IA" is disabled, shown on hover; null when it's enabled.
  const syncBlocked = syncing
    ? 'Indexação em andamento'
    : !documents.some((doc) => doc.status === 'pending') ? 'Nenhum arquivo aguardando sincronização' : null
  // One batch at a time: the API refuses uploads (409) while a file is split or a job runs, so the button says so.
  const busy = syncing || documents.some((doc) => doc.status === 'processing')
  const shown = filter === 'all' ? documents : documents.filter((doc) => doc.status === filter)

  return (
    <>
      {/* Header: the page title, and the refresh, sync and upload buttons on the right. */}
      <Group px="md" pt="md" justify="space-between">
        <Title order={3}>Dados</Title>
        <Group gap="xs">
          <Button size="sm" variant="subtle" leftSection={<IconRefresh size={16} />} onClick={load}>
            Atualizar
          </Button>
          {/* Only useful when a file waits to be indexed and no job is running already. A disabled button gets no
              mouse events, so the tooltip sits on a wrapper. */}
          <Tooltip label={syncBlocked} disabled={!syncBlocked}>
            <div>
              <Button
                size="sm"
                variant="light"
                leftSection={syncing ? <Loader size={14} /> : <IconSparkles size={16} />}
                disabled={syncBlocked !== null}
                onClick={sync}
              >
                {syncing ? 'Indexando…' : 'Sincronizar com IA'}
              </Button>
            </div>
          </Tooltip>
          <Tooltip label="Aguarde o processamento terminar" disabled={!busy}>
            <div>
              <FileButton multiple onChange={pick} accept="application/pdf" resetRef={resetPicker}>
                {(props) => (
                  <Button
                    {...props}
                    size="sm"
                    variant="light"
                    leftSection={sending ? <Loader size={14} /> : <IconUpload size={16} />}
                    disabled={busy || sending !== null}
                  >
                    {sending ?? 'Enviar PDFs'}
                  </Button>
                )}
              </FileButton>
            </div>
          </Tooltip>
        </Group>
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

      {/* The job runs in Bedrock for minutes and the page doesn't reload on its own, so say what's going on. */}
      {syncing && (
        <Alert mx="md" mt="md" color="blue" icon={<Loader size={16} />}>
          Indexando seus arquivos para a IA. Isso pode levar alguns minutos. Clique em Atualizar para ver o progresso.
        </Alert>
      )}

      {/* How many files are in each status; picking one shows only those, so 3 processing among 400 are easy to find. */}
      <SegmentedControl
        mx="md"
        mt="md"
        size="xs"
        value={filter}
        onChange={(value) => setFilter(value as 'all' | 'processing' | 'pending')}
        data={[
          { value: 'all', label: `Todos ${documents.length}` },
          { value: 'processing', label: `Processando ${count('processing')}` },
          { value: 'pending', label: `Aguardando ${count('pending')}` },
        ]}
      />

      {/* Fixed-width tiles that wrap from the top left, like a file explorer. */}
      <Group p="md" gap="lg" align="flex-start">
        {shown.map((doc) => (
          <Stack key={doc.name} w={110} align="center" gap={4} style={{ cursor: 'pointer' }} onClick={() => open(doc.name)}>
            {doc.name.toLowerCase().endsWith('.pdf')
              ? <IconFileTypePdf size={56} stroke={1.2} color="var(--mantine-color-red-6)" />
              : <IconFile size={56} stroke={1.2} />}
            <Text size="sm" ta="center" lineClamp={2} style={{ wordBreak: 'break-word' }}>{doc.name}</Text>
            {doc.status !== 'ready' && <Text size="xs" ta="center" c={LABEL[doc.status].color}>{LABEL[doc.status].text}</Text>}
          </Stack>
        ))}
      </Group>

      <DocumentViewer viewer={viewer} onClose={() => setViewer(null)} />

      <Modal opened={toReplace !== null} onClose={() => setToReplace(null)} title="Substituir arquivos?" centered>
        <Text size="sm">Estes arquivos já existem e serão substituídos:</Text>
        {toReplace
          ?.filter((file) => documents.some((doc) => doc.name === file.name))
          .map((file) => <Text key={file.name} size="sm" fw={500}>{file.name}</Text>)}
        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={() => setToReplace(null)}>Cancelar</Button>
          <Button onClick={() => upload(toReplace!)}>Substituir</Button>
        </Group>
      </Modal>
    </>
  )
}
