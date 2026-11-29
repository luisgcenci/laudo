import { ActionIcon, useComputedColorScheme, useMantineColorScheme } from '@mantine/core'
import { IconMoonStars, IconSun } from '@tabler/icons-react'

// Round sun/moon button in the top-right corner. Mantine saves the choice in localStorage.
export default function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme()
  const dark = useComputedColorScheme('light') === 'dark'

  return (
    <ActionIcon
      onClick={() => setColorScheme(dark ? 'light' : 'dark')}
      variant="light"
      color={dark ? 'yellow' : 'indigo'}
      size="lg"
      radius="xl"
      aria-label={dark ? 'Modo claro' : 'Modo escuro'}
      pos="fixed"
      top={16}
      right={16}
      style={{ zIndex: 100 }}
    >
      {dark ? <IconSun size={18} /> : <IconMoonStars size={18} />}
    </ActionIcon>
  )
}
