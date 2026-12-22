import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import HomePage from '@/app/page'
import { projects, projectSections } from '@/data/projects'

vi.mock('next/image', () => ({
  default: ({
    alt,
    fill,
    priority,
    ...props
  }: {
    alt: string
    fill?: boolean
    priority?: boolean
    [key: string]: unknown
  }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} data-fill={fill} data-priority={priority} {...props} />
  ),
}))
vi.mock('@/components/effects/aurora', () => ({ Aurora: () => null }))
vi.mock('@/components/effects/split-text', () => ({
  SplitText: ({ text }: { text: string }) => <span>{text}</span>,
}))
vi.mock('@/components/effects/glow-card', () => ({
  GlowCard: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))
vi.mock('@/components/home/github-stats-card', () => ({
  GitHubStatsCard: () => <div data-testid="github-stats-card" />,
}))

describe('HomePage', () => {
  it('renders hero name', () => {
    render(<HomePage />)
    expect(screen.getByText('Crawford Young')).toBeInTheDocument()
  })
  it('hero leads with the product pitch', () => {
    render(<HomePage />)
    expect(
      screen.getByRole('heading', { level: 1, name: 'I build AI products and developer tools.' })
    ).toBeInTheDocument()
  })
  it('hero keeps name and role as eyebrow', () => {
    render(<HomePage />)
    expect(screen.getByText(/Crawford Young/)).toBeInTheDocument()
    expect(screen.getByText(/AI & Software Engineer/)).toBeInTheDocument()
  })
  it('hero has Cybond and GitHub CTAs', () => {
    render(<HomePage />)
    expect(screen.getByRole('link', { name: /try cybond/i })).toHaveAttribute(
      'href',
      'https://cybond.crawfordyoung.dev'
    )
    const githubProfileLink = screen
      .getAllByRole('link', { name: /github/i })
      .find((link) => link.getAttribute('href') === 'https://github.com/Crawford-Young')
    expect(githubProfileLink).toBeInTheDocument()
  })
  it('has contact email link', () => {
    render(<HomePage />)
    expect(screen.getByRole('link', { name: /email me/i })).toHaveAttribute(
      'href',
      'mailto:hello@crawfordyoung.dev'
    )
  })
  it('has link to hobbies', () => {
    render(<HomePage />)
    expect(screen.getByRole('link', { name: /explore/i })).toHaveAttribute('href', '/hobbies')
  })
  it('renders profile image', () => {
    render(<HomePage />)
    expect(screen.getByAltText('Crawford Young')).toBeInTheDocument()
  })
  it('sizes the fill avatar to its fixed 48px (w-12) box at every breakpoint', () => {
    render(<HomePage />)
    expect(screen.getByAltText('Crawford Young')).toHaveAttribute('sizes', '48px')
  })
  it('renders all three flagship sections', () => {
    render(<HomePage />)
    expect(screen.getByRole('heading', { name: 'Cybond' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '@crawfordyoung/ui Component Library' })
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: "Cy's Music" })).toBeInTheDocument()
  })
  it('shows a few non-flagship projects per section, web apart from games', () => {
    render(<HomePage />)
    for (const { category, title } of projectSections) {
      const group = screen.getByRole('heading', { level: 2, name: title }).parentElement
      const shown = within(group as HTMLElement)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent)
      const eligible = projects
        .filter((p) => !p.flagship && p.category === category)
        .map((p) => p.title)
      expect(shown).toEqual(eligible.slice(0, 4))
    }
    expect(screen.getByRole('link', { name: /all projects/i })).toHaveAttribute('href', '/projects')
  })
  it('keeps the contact anchor for nav', () => {
    const { container } = render(<HomePage />)
    expect(container.querySelector('#contact')).toBeInTheDocument()
  })
})
