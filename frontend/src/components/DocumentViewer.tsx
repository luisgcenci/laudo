import { fetchAuthSession } from 'aws-amplify/auth'
import { Modal } from '@mantine/core'

// A 5-minute link to a file in the documents bucket (see the documents-api spec).
export async function documentUrl(name: string) {
  const session = await fetchAuthSession()
  const token = session.tokens!.idToken!.toString()
  const response = await fetch(`${import.meta.env.VITE_DOCUMENTS_URL}/${encodeURIComponent(name)}`, {
    headers: { Authorization: token },
  })
  return (await response.json()).url as string
}

// The browser's own PDF viewer, inside the app. `viewer` is the open file, or null when it's closed.
export default function DocumentViewer({ viewer, onClose }: {
  viewer: { name: string; url: string } | null
  onClose: () => void
}) {
  return (
    <Modal opened={viewer !== null} onClose={onClose} title={viewer?.name} size="90%">
      <iframe src={viewer?.url} title={viewer?.name} style={{ width: '100%', height: '80vh', border: 0 }} />
    </Modal>
  )
}
