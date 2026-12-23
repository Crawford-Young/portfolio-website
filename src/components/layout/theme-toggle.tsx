'use client'

import { useTheme } from 'next-themes'
import { ThemeToggle as LibraryThemeToggle } from '@/lib/ui'

export function ThemeToggle(): React.JSX.Element {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <LibraryThemeToggle
      theme={resolvedTheme}
      onThemeChange={setTheme}
      className="min-h-11 min-w-11 rounded-full text-muted-foreground motion-reduce:transition-none"
    />
  )
}
