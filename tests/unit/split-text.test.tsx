import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SplitText } from '@/components/effects/split-text'

// Motion's transitions never reach the DOM, so the mock surfaces each letter's delay as an
// attribute the test can read.
vi.mock('motion/react', () => ({
  motion: {
    span: ({
      children,
      className,
      transition,
    }: {
      children: React.ReactNode
      className?: string
      transition: { delay: number }
    }) => (
      <span className={className} data-delay={transition.delay}>
        {children}
      </span>
    ),
  },
}))

const STEP = 0.028

function stubReducedMotion(matches: boolean): void {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }))
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('SplitText', () => {
  it('names a heading by its full text, with no aria-label on a generic span', () => {
    stubReducedMotion(false)
    const { container } = render(
      <h1>
        <SplitText text="Hello World" />
      </h1>
    )
    expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument()
    expect(container.querySelector('[aria-label]')).toBeNull()
  })

  it('hides the per-letter spans from assistive tech', () => {
    stubReducedMotion(false)
    const { container } = render(<SplitText text="Hi" />)
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('Hi')
    expect(screen.getByText('Hi', { selector: '.sr-only' })).toBeInTheDocument()
  })

  it('anchors the sr-only copy with a relative wrapper and keeps it out of selections', () => {
    stubReducedMotion(false)
    const { container } = render(<SplitText text="Hi" className="headline" />)
    const wrapper = container.firstElementChild
    expect(wrapper).toHaveClass('relative', 'headline')
    expect(screen.getByText('Hi', { selector: '.sr-only' })).toHaveClass('select-none')
  })

  it('reserves descender space in word wrappers so g/y are not clipped', () => {
    stubReducedMotion(false)
    const { container } = render(<SplitText text="Crawford Young" />)
    const wrappers = Array.from(container.querySelectorAll('span')).filter(
      (s) => s.style.overflow === 'hidden'
    )
    expect(wrappers).toHaveLength(2)
    for (const w of wrappers) {
      expect(w.style.paddingBottom).toBe('0.15em')
      expect(w.style.marginBottom).toBe('-0.15em')
    }
  })

  it('staggers each letter by one step after the base delay, spaces not counted', () => {
    stubReducedMotion(false)
    const { container } = render(<SplitText text="ab cd" delay={1} />)
    const letters = Array.from(container.querySelectorAll('[data-delay]')).filter(
      (el) => el.textContent !== '\u00a0'
    )
    expect(letters.map((el) => [el.textContent, Number(el.getAttribute('data-delay'))])).toEqual([
      ['a', 1],
      ['b', 1 + STEP],
      ['c', 1 + 2 * STEP],
      ['d', 1 + 3 * STEP],
    ])
  })

  it('renders plain text with no per-letter spans when reduced motion is preferred', () => {
    stubReducedMotion(true)
    const { container } = render(
      <h1>
        <SplitText text="Hello World" className="headline" />
      </h1>
    )
    expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument()
    const text = screen.getByText('Hello World')
    expect(text).toHaveClass('headline')
    expect(text.childElementCount).toBe(0)
    expect(container.querySelector('[data-delay], [aria-label]')).toBeNull()
  })

  it('renders visible text on SSR without trapping letters at opacity:0', async () => {
    stubReducedMotion(false)
    const { renderToString } = await import('react-dom/server')
    const html = renderToString(
      <h1>
        <SplitText text="Hello World" className="headline" />
      </h1>
    )
    expect(html).toContain('Hello World')
    expect(html).toContain('class="relative headline"')
    expect(html).not.toContain('opacity:0')
  })
})
