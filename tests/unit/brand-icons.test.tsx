import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { GithubIcon, LinkedinIcon } from '@/components/icons/brand-icons'

// Intended contract, written from lucide 0.511's behaviour (not copied from output):
// decorative by default, labelled icons stay exposed, and call-site classes keep the
// lucide class names that styles may target.
describe.each([
  ['github', GithubIcon],
  ['linkedin', LinkedinIcon],
] as const)('%s brand icon', (name, Icon) => {
  it('is hidden from assistive tech by default', () => {
    const { container } = render(<Icon />)
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('stays exposed when the caller labels it', () => {
    const { container } = render(<Icon aria-label={`${name} profile`} />)
    const svg = container.querySelector('svg')
    expect(svg).not.toHaveAttribute('aria-hidden')
    expect(svg).toHaveAttribute('aria-label', `${name} profile`)
  })

  it('stays exposed when the caller gives it a role', () => {
    const { container } = render(<Icon role="img" />)
    expect(container.querySelector('svg')).not.toHaveAttribute('aria-hidden')
  })

  it('keeps the lucide classes and appends the caller className', () => {
    const { container } = render(<Icon className="h-4 w-4" />)
    expect(container.querySelector('svg')).toHaveAttribute('class', `lucide lucide-${name} h-4 w-4`)
  })

  it('renders the 24px stroked lucide frame', () => {
    const { container } = render(<Icon />)
    const svg = container.querySelector('svg')
    expect(svg).toHaveAttribute('viewBox', '0 0 24 24')
    expect(svg).toHaveAttribute('stroke', 'currentColor')
    expect(svg).toHaveAttribute('fill', 'none')
    expect(svg?.childElementCount).toBeGreaterThan(0)
  })
})
