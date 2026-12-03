import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import HobbiesPage from '@/app/hobbies/page'

vi.mock('@/components/effects/aurora', () => ({ Aurora: () => null }))
vi.mock('motion/react', () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
  },
}))

vi.mock('@/content/hubs/hobbies.mdx', () => ({
  default: () => <p>hobbies hub intro</p>,
}))

describe('HobbiesPage', () => {
  it('renders heading', () => {
    render(<HobbiesPage />)
    expect(screen.getByRole('heading', { name: /beyond the code/i })).toBeInTheDocument()
  })

  it('renders all 5 hobbies', () => {
    render(<HobbiesPage />)
    expect(screen.getByRole('heading', { name: 'Outdoors' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Playing Instruments' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Chess' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Video Games' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Writing & Philosophy' })).toBeInTheDocument()
  })

  it('renders detail cards for a hobby', () => {
    render(<HobbiesPage />)
    expect(screen.getByText('Lacrosse')).toBeInTheDocument()
    expect(screen.getByText('5 Instruments')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /challenge me/i })).toBeInTheDocument()
  })

  it('renders hobby photos', () => {
    render(<HobbiesPage />)
    const imgs = screen.getAllByRole('img')
    expect(imgs.length).toBeGreaterThanOrEqual(4)
  })

  it('sizes hobby photos for full width on phones and the 224px column on desktop', () => {
    render(<HobbiesPage />)
    for (const img of screen.getAllByRole('img')) {
      expect(img).toHaveAttribute('sizes', '(min-width: 768px) 224px, calc(100vw - 116px)')
    }
  })

  it('renders the hub intro as a plain block, not an article', () => {
    const { container } = render(<HobbiesPage />)
    const intro = screen.getByText('hobbies hub intro')
    expect(intro.closest('article')).toBeNull()
    expect(container.querySelector('article')).toBeNull()
  })

  it('renders the hub intro between the heading and the first card', () => {
    render(<HobbiesPage />)
    const intro = screen.getByText('hobbies hub intro')
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.compareDocumentPosition(intro)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(intro.compareDocumentPosition(screen.getByRole('heading', { name: 'Outdoors' }))).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING
    )
  })
})
