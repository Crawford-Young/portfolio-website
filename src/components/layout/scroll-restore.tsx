'use client'

import { useEffect } from 'react'

const GIVE_UP_MS = 2000
const READER_TAKES_OVER = ['wheel', 'pointerdown', 'keydown'] as const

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

    const { navigation } = window
    const positions = new Map<string, number>()
    let frame = 0

    const stopWaiting = (): void => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    // While waiting, the browser scrolls the old page under the new entry: not a position to keep.
    const remember = (): void => {
      const key = navigation.currentEntry?.key
      if (key && !frame) positions.set(key, window.scrollY)
    }

    // `popstate` would not do: a click on a jump link fires it too, and must keep its jump.
    const restore = (event: NavigationCurrentEntryChangeEvent): void => {
      // Next replaces the entry it has just gone back to, so a replace must not end the wait.
      if (event.navigationType === 'replace') return
      stopWaiting()
      if (event.navigationType !== 'traverse') return
      const top = positions.get(navigation.currentEntry?.key ?? '')
      if (top === undefined) return

      const giveUpAt = performance.now() + GIVE_UP_MS
      const attempt = (): void => {
        frame = 0
        const lowest = document.documentElement.scrollHeight - window.innerHeight
        if (lowest >= Math.floor(top)) window.scrollTo({ top, behavior: 'instant' })
        else if (performance.now() < giveUpAt) frame = requestAnimationFrame(attempt)
      }
      frame = requestAnimationFrame(attempt)
    }

    // The reader can scroll before this runs, and may not scroll again before leaving.
    remember()

    const passive = { passive: true }
    window.addEventListener('scroll', remember, passive)
    navigation.addEventListener('currententrychange', restore)
    READER_TAKES_OVER.forEach((type) => window.addEventListener(type, stopWaiting, passive))
    return () => {
      stopWaiting()
      window.removeEventListener('scroll', remember)
      navigation.removeEventListener('currententrychange', restore)
      READER_TAKES_OVER.forEach((type) => window.removeEventListener(type, stopWaiting))
    }
  }, [])

  return null
}
