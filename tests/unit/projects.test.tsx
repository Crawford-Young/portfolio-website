import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import ProjectsPage from '@/app/projects/page'

vi.mock('@/components/effects/spotlight', () => ({
  Spotlight: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))
vi.mock('@/components/effects/glow-card', () => ({
  GlowCard: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

vi.mock('@/content/hubs/projects.mdx', () => ({
  default: () => <p>projects hub intro</p>,
}))

describe('ProjectsPage', () => {
  it('renders heading', () => {
    render(<ProjectsPage />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Projects')
  })
  it('renders all 8 projects', () => {
    render(<ProjectsPage />)
    expect(screen.getByText('@crawfordyoung/ui Component Library')).toBeInTheDocument()
    expect(screen.getByText('Cybond')).toBeInTheDocument()
    expect(screen.getByText('HTML Idle Game')).toBeInTheDocument()
  })
  it('renders flagship cards with pitch copy', () => {
    render(<ProjectsPage />)
    expect(
      screen.getByText(
        "An AI scheduling advisor that connects to your Google Calendar, understands how you actually spend your time, and helps you plan your week with intention — plus the social layer competitors don't have: streaks, public profiles, and schedule sharing with per-event privacy."
      )
    ).toBeInTheDocument()
  })
  it('renders flagships before other projects', () => {
    render(<ProjectsPage />)
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)
    expect(headings.indexOf('Cybond')).toBeLessThan(headings.indexOf('Chess Puzzle Generator'))
  })

  it('renders the hub intro between the heading and the first card', () => {
    render(<ProjectsPage />)
    const intro = screen.getByText('projects hub intro')
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.compareDocumentPosition(intro)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(
      intro.compareDocumentPosition(screen.getByText('@crawfordyoung/ui Component Library'))
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('renders the hub intro in a plain div, not an article', () => {
    render(<ProjectsPage />)
    const intro = screen.getByText('projects hub intro')
    expect(intro.parentElement?.tagName).toBe('DIV')
    expect(intro.closest('article')).toBeNull()
  })
})
