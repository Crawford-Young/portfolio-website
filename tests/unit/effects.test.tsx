import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Aurora } from '@/components/effects/aurora'
import { GlowCard } from '@/components/effects/glow-card'
import { CountUp } from '@/components/effects/count-up'
import { Spotlight } from '@/components/effects/spotlight'
import { letterDelays } from '@/components/effects/split-text'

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
