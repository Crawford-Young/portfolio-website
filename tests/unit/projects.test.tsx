import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import ProjectsPage from '@/app/projects/page'
import { projects, projectSections } from '@/data/projects'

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
  it('renders every project once, under its own section heading', () => {
    render(<ProjectsPage />)
    for (const { category, title } of projectSections) {
      const section = screen.getByRole('region', { name: title })
      const expected = projects.filter((p) => p.category === category).map((p) => p.title)
      const shown = within(section)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent)
      expect(shown).toHaveLength(expected.length)
      expect(shown).toEqual(expect.arrayContaining(expected))
    }
  })
  it('links to each section from the top of the page', () => {
    render(<ProjectsPage />)
    const nav = screen.getByRole('navigation', { name: 'Project sections' })
    for (const { category, title } of projectSections) {
      expect(within(nav).getByRole('link', { name: title })).toHaveAttribute('href', `#${category}`)
      expect(screen.getByRole('region', { name: title })).toHaveAttribute('id', category)
    }
  })
  it('marks unfinished projects, and only those', () => {
    render(<ProjectsPage />)
    const unfinished = projects.filter((p) => p.inProgress).map((p) => p.title)
    expect(unfinished.length).toBeGreaterThan(0)
    const badged = screen
      .queryAllByText('In progress')
      .map((badge) => badge.closest('.group')?.querySelector('h3')?.textContent)
    expect(badged.sort()).toEqual(unfinished.sort())
  })
  it('renders flagship cards with pitch copy', () => {
    render(<ProjectsPage />)
    expect(
      screen.getByText(
        'A week calendar for the habits you want to keep. Give each one a weekly target, let Cy, the built-in AI assistant, propose events you approve, and share your week with friends at the level of detail you choose.'
      )
    ).toBeInTheDocument()
  })
  it('renders flagships before other projects', () => {
    render(<ProjectsPage />)
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)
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
