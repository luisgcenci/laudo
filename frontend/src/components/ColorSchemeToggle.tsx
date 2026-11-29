import { Center, SegmentedControl, useComputedColorScheme, useMantineColorScheme } from '@mantine/core'
import { IconMoon, IconSun } from '@tabler/icons-react'

// Small "Claro | Escuro" pill. Mantine saves the choice in localStorage.
export default function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme()
  const scheme = useComputedColorScheme('light')

  return (
    <SegmentedControl
      fullWidth
      size="xs"
      radius="xl"
      value={scheme}
      onChange={(value) => setColorScheme(value as 'light' | 'dark')}
      data={[
        { value: 'light', label: <Center style={{ gap: 6 }}><IconSun size={14} />Claro</Center> },
        { value: 'dark', label: <Center style={{ gap: 6 }}><IconMoon size={14} />Escuro</Center> },
      ]}
    />
  )
}
