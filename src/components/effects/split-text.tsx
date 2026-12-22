'use client'

import { motion } from 'motion/react'
import { useIsHydrated, usePrefersReducedMotion } from '@/lib/motion'

interface SplitTextProps {
  readonly text: string
  readonly className?: string
  readonly delay?: number
}

// Seconds between consecutive letters.
const STAGGER_SECONDS = 0.028

/**
 * Animation delay of every letter, grouped by word, so the stagger runs across the whole line.
 * Spaces don't advance it: each word's list has one extra last entry, the delay of the space
 * after the word, which equals the next word's first-letter delay.
 */
export function letterDelays(words: readonly string[], delay: number): number[][] {
  let lettersBefore = 0
  return words.map((word) => {
    const start = lettersBefore
    lettersBefore += word.length
    return Array.from({ length: word.length + 1 }, (_, i) => delay + (start + i) * STAGGER_SECONDS)
  })
}

export function SplitText({ text, className, delay = 0 }: SplitTextProps): React.JSX.Element {
  const reduced = usePrefersReducedMotion()
  const hydrated = useIsHydrated()

  if (reduced) return <span className={className}>{text}</span>

  if (!hydrated) {
    return (
      <span data-split-text="" className={className ? `relative ${className}` : 'relative'}>
        {text}
      </span>
    )
  }

  const words = text.split(' ')
  const delays = letterDelays(words, delay)

  return (
    // aria-label is prohibited on a role-less span, so the name is real text: a visually-hidden
    // copy for assistive tech, with the animated letters hidden from it. `relative` anchors the
    // absolutely positioned sr-only copy so it cannot escape into a scroller's static position;
    // select-none keeps that copy out of a selection, which would otherwise copy the text twice.
    <span data-split-text="" className={className ? `relative ${className}` : 'relative'}>
      <span className="sr-only select-none">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span
            key={wi}
            className="inline-block"
            style={{ overflow: 'hidden', paddingBottom: '0.15em', marginBottom: '-0.15em' }}
          >
            {word.split('').map((char, ci) => (
              <motion.span
                key={ci}
                className="inline-block"
                initial={{ y: '110%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: 0.55,
                  delay: delays[wi][ci],
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {char}
              </motion.span>
            ))}
            {wi < words.length - 1 && (
              <motion.span
                className="inline-block"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0, delay: delays[wi][word.length] }}
              >
                &nbsp;
              </motion.span>
            )}
          </span>
        ))}
      </span>
    </span>
  )
}
