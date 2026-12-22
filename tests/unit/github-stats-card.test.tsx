import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { GitHubStatsCard } from '@/components/home/github-stats-card'
import { getGitHubProfile, getGitHubStars } from '@/server/queries/github'

vi.mock('@/server/queries/github', () => ({
  getGitHubProfile: vi.fn(),
  getGitHubStars: vi.fn(),
}))

vi.mock('@/components/effects/glow-card', () => ({
  GlowCard: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

beforeEach(() => {
  vi.mocked(getGitHubProfile).mockResolvedValue({
    unavailable: false,
    repos: 15,
    followers: 42,
  })
  vi.mocked(getGitHubStars).mockResolvedValue({
    unavailable: false,
    stars: 33,
  })
})

describe('GitHubStatsCard', () => {
  it('renders total stars with tabular-nums', async () => {
    render(await GitHubStatsCard())
    const value = screen.getByText('33')
    expect(value).toBeInTheDocument()
    expect(value).toHaveClass('font-mono', 'tabular-nums')
  })

  it('renders repo count', async () => {
    render(await GitHubStatsCard())
    expect(screen.getByText('15')).toBeInTheDocument()
  })

  it('renders follower count', async () => {
    render(await GitHubStatsCard())
    expect(screen.getByText('42')).toBeInTheDocument()
  })

  it('renders the Stars label', async () => {
    render(await GitHubStatsCard())
    expect(screen.getByText('Stars')).toBeInTheDocument()
  })

  it('renders the Repos label', async () => {
    render(await GitHubStatsCard())
    expect(screen.getByText('Repos')).toBeInTheDocument()
  })

  it('renders the Followers label', async () => {
    render(await GitHubStatsCard())
    expect(screen.getByText('Followers')).toBeInTheDocument()
  })

  it('leaves the Stars stat out while there are none, and keeps the others', async () => {
    vi.mocked(getGitHubStars).mockResolvedValueOnce({ unavailable: false, stars: 0 })
    render(await GitHubStatsCard())
    expect(screen.queryByText('Stars')).not.toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
    expect(screen.getByText('Repos')).toBeInTheDocument()
    expect(screen.getByText('Followers')).toBeInTheDocument()
  })

  it('renders a calm unavailable message instead of zeros when GitHub fetch fails', async () => {
    vi.mocked(getGitHubProfile).mockResolvedValueOnce({ unavailable: true })
    vi.mocked(getGitHubStars).mockResolvedValueOnce({ unavailable: true })
    render(await GitHubStatsCard())
    expect(screen.getByText('GitHub stats are temporarily unavailable.')).toBeInTheDocument()
    expect(screen.queryByText('Stars')).not.toBeInTheDocument()
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })

  it('renders static achievement badges', async () => {
    render(await GitHubStatsCard())
    expect(screen.getByText('Quickdraw')).toBeInTheDocument()
    expect(screen.getByText('Pull Shark')).toBeInTheDocument()
    expect(screen.getByText('YOLO')).toBeInTheDocument()
  })

  it('renders GitHub profile link', async () => {
    render(await GitHubStatsCard())
    expect(screen.getByRole('link', { name: /@Crawford-Young/i })).toHaveAttribute(
      'href',
      'https://github.com/Crawford-Young'
    )
  })
})
