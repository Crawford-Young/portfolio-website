import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Aurora } from '@/components/effects/aurora'
import { GlowCard } from '@/components/effects/glow-card'
import { CountUp } from '@/components/effects/count-up'
import { RotatingText } from '@/components/effects/rotating-text'
import { Spotlight } from '@/components/effects/spotlight'
import { SplitText, letterDelays } from '@/components/effects/split-text'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Aurora', () => {
  it('renders without error', () => {
    const { container } = render(<Aurora />)
    expect(container.firstChild).toBeInTheDocument()
  })
})

describe('GlowCard', () => {
  it('renders children', () => {
    render(
      <GlowCard>
        <span>content</span>
      </GlowCard>
    )
    expect(screen.getByText('content')).toBeInTheDocument()
  })
})

describe('CountUp', () => {
  it('renders the target value', () => {
    render(<CountUp to={200} suffix="%" />)
    expect(screen.getByText(/200/)).toBeInTheDocument()
  })
})

describe('RotatingText', () => {
  it('renders the first item', () => {
    render(<RotatingText items={['President', 'Member']} />)
    expect(screen.getByText('President')).toBeInTheDocument()
  })
})

describe('Spotlight', () => {
  it('renders children', () => {
    render(
      <Spotlight>
        <p>inner</p>
      </Spotlight>
    )
    expect(screen.getByText('inner')).toBeInTheDocument()
  })
})

describe('SplitText', () => {
  it('renders the full text accessibly', () => {
    render(<SplitText text="Hello World" />)
    // aria-label provides the full text for screen readers
    expect(screen.getByLabelText('Hello World')).toBeInTheDocument()
  })

  it('reserves descender space in word wrappers so g/y are not clipped', () => {
    const { container } = render(<SplitText text="Crawford Young" />)
    const wrappers = Array.from(container.querySelectorAll('span')).filter(
      (s) => s.style.overflow === 'hidden'
    )
    expect(wrappers.length).toBeGreaterThan(0)
    for (const w of wrappers) {
      expect(w.style.paddingBottom).toBe('0.15em')
      expect(w.style.marginBottom).toBe('-0.15em')
    }
  })

  it('renders plain text with no per-letter spans when reduced motion is preferred', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
    )
    render(<SplitText text="Hello World" className="headline" />)
    const text = screen.getByLabelText('Hello World')
    expect(text).toHaveTextContent('Hello World')
    expect(text).toHaveClass('headline')
    expect(text.childElementCount).toBe(0)
  })
})

describe('letterDelays', () => {
  // Seconds between consecutive letters in the stagger.
  const STEP = 0.028
  const at = (delay: number, letterIndices: readonly number[]): number[] =>
    letterIndices.map((n) => delay + n * STEP)

  it('staggers letters across the whole line, counting letters but not spaces', () => {
    // "I build AI": letters are numbered 0..7 across the line. Each word's last entry is the
    // space after it, which shares the index of the next word's first letter.
    expect(letterDelays(['I', 'build', 'AI'], 0.5)).toEqual([
      at(0.5, [0, 1]),
      at(0.5, [1, 2, 3, 4, 5, 6]),
      at(0.5, [6, 7, 8]),
    ])
  })

  it('starts the first letter at the base delay', () => {
    expect(letterDelays(['Hi'], 0)).toEqual([at(0, [0, 1, 2])])
  })
})
