'use client'

import { useEffect } from 'react'

const GIVE_UP_MS = 2000

/**
 * Puts the reader back where they were after the browser's Back or Forward button.
 *
 * Firefox restores the scroll position while the page being left is still showing. When
 * that page is shorter, the position is cut to its height and nothing corrects it once
 * the taller page is in place. Positions are kept per history entry, not per address,
 * so two visits to one page each keep their own. A browser without the Navigation API
 * keeps its own behaviour.
 */
export function ScrollRestore(): null {
  useEffect(() => {
    if (!('navigation' in window)) return

    const positions = new Map<string, number>()
    let frame = 0

    const remember = (): void => {
      const key = window.navigation.currentEntry?.key
      if (key) positions.set(key, window.scrollY)
    }

    const restore = (): void => {
      cancelAnimationFrame(frame)
      const top = positions.get(window.navigation.currentEntry?.key ?? '')
      if (top === undefined) return

      const giveUpAt = performance.now() + GIVE_UP_MS
      const attempt = (): void => {
        const lowest = document.documentElement.scrollHeight - window.innerHeight
        if (lowest >= Math.floor(top)) window.scrollTo({ top, behavior: 'instant' })
        else if (performance.now() < giveUpAt) frame = requestAnimationFrame(attempt)
      }
      frame = requestAnimationFrame(attempt)
    }

    window.addEventListener('scroll', remember, { passive: true })
    window.addEventListener('popstate', restore)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', remember)
      window.removeEventListener('popstate', restore)
    }
  }, [])

  return null
}
