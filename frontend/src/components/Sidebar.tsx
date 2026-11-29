import { Stack } from '@mantine/core'
import ColorSchemeToggle from './ColorSchemeToggle.tsx'

// Left nav bar. Settings sit at the bottom.
export default function Sidebar() {
  return (
    <Stack h="100%" justify="flex-end">
      <ColorSchemeToggle />
    </Stack>
  )
}
