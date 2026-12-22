import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { SplitText } from '@/components/effects/split-text'

const STEP = 0.028

describe('SplitText', () => {
  it('names a heading by its full text, with no aria-label on a generic span', () => {
    const { container } = render(
      <h1>
        <SplitText text="Hello World" />
      </h1>
    )
    expect(screen.getByRole('heading', { name: 'Hello World' })).toBeInTheDocument()
    expect(container.querySelector('[aria-label]')).toBeNull()
  })

  it('hides the per-letter spans from assistive tech', () => {
    const { container } = render(<SplitText text="Hi" />)
    expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('Hi')
    expect(screen.getByText('Hi', { selector: '.sr-only' })).toBeInTheDocument()
  })

  it('anchors the sr-only copy with a relative wrapper and keeps it out of selections', () => {
    const { container } = render(<SplitText text="Hi" className="headline" />)
    const wrapper = container.firstElementChild
    expect(wrapper).toHaveClass('relative', 'headline')
    expect(screen.getByText('Hi', { selector: '.sr-only' })).toHaveClass('select-none')
  })

  it('reserves descender space in word wrappers so g/y are not clipped', () => {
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
    const { container } = render(<SplitText text="ab cd" delay={1} />)
    const letters = Array.from(container.querySelectorAll<HTMLElement>('.split-letter'))
    expect(letters.map((el) => [el.textContent, parseFloat(el.style.animationDelay)])).toEqual([
      ['a', 1],
      ['b', 1 + STEP],
      ['c', 1 + 2 * STEP],
      ['d', 1 + 3 * STEP],
    ])
  })

  it('renders visible text on SSR without trapping letters at opacity:0', async () => {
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
