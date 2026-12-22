'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useIsHydrated } from '@/lib/motion'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/lib/ui'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = useIsHydrated()

  if (!mounted) {
    return (
      <button
        type="button"
        aria-label="Toggle color theme"
        disabled
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="h-4 w-4" aria-hidden="true" />
      </button>
    )
  }

  const isDark = resolvedTheme === 'dark'
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label="Toggle color theme"
            onClick={() => setTheme(isDark ? 'light' : 'dark')}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-surface-raised transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
