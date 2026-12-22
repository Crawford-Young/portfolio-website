interface SplitTextProps {
  readonly text: string
  readonly className?: string
  readonly delay?: number
}

// Seconds between consecutive letters.
const STAGGER_SECONDS = 0.028

/**
 * Animation delay of every letter, grouped by word, so the stagger runs across the whole line.
 * Spaces don't advance it.
 */
export function letterDelays(words: readonly string[], delay: number): number[][] {
  let lettersBefore = 0
  return words.map((word) => {
    const start = lettersBefore
    lettersBefore += word.length
    return Array.from({ length: word.length }, (_, i) => delay + (start + i) * STAGGER_SECONDS)
  })
}

/**
 * Headline whose letters rise in one after another. The animation is plain CSS (`split-letter` in
 * globals.css), so it renders on the server and ships no JavaScript: it starts with the first
 * paint instead of after hydration, and reduced-motion visitors get still text from a media query.
 */
export function SplitText({ text, className, delay = 0 }: SplitTextProps): React.JSX.Element {
  const words = text.split(' ')
  const delays = letterDelays(words, delay)

  return (
    // aria-label is prohibited on a role-less span, so the name is real text: a visually-hidden
    // copy for assistive tech, with the animated letters hidden from it. `relative` anchors the
    // absolutely positioned sr-only copy so it cannot escape into a scroller's static position;
    // select-none keeps that copy out of a selection, which would otherwise copy the text twice.
    <span className={className ? `relative ${className}` : 'relative'}>
      <span className="sr-only select-none">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wi) => (
          <span
            key={wi}
            className="inline-block"
            style={{ overflow: 'hidden', paddingBottom: '0.15em', marginBottom: '-0.15em' }}
          >
            {word.split('').map((char, ci) => (
              <span
                key={ci}
                className="split-letter inline-block"
                style={{ animationDelay: `${delays[wi][ci].toFixed(3)}s` }}
              >
                {char}
              </span>
            ))}
            {wi < words.length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </span>
    </span>
  )
}
