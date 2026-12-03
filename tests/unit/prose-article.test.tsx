import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import AboutPage from '@/app/about/page'
import ProjectPage from '@/app/projects/[slug]/page'
import WritingPiecePage from '@/app/writing/[slug]/page'
import { Prose } from '@/components/writing/prose'

vi.mock('@/content/about.mdx', () => ({
  default: () => <p>about body</p>,
}))
vi.mock('@/app/projects/[slug]/content-map', () => ({
  projectContent: { cybond: async () => ({ default: () => <p>writeup body</p> }) },
}))

vi.mock('@/app/writing/content-map', () => ({
  writingContent: { almost: async () => ({ default: () => <p>piece body</p> }) },
}))

describe('Prose', () => {
  it('renders an article by default', () => {
    const { container } = render(
      <Prose>
        <p>piece</p>
      </Prose>
    )
    expect(container.firstElementChild?.tagName).toBe('ARTICLE')
  })

  it('renders a div when asked for one', () => {
    const { container } = render(
      <Prose as="div">
        <p>intro</p>
      </Prose>
    )
    expect(container.firstElementChild?.tagName).toBe('DIV')
  })
})

describe('self-contained pages wrap their prose in an article', () => {
  it('about page', () => {
    render(<AboutPage />)
    expect(screen.getByText('about body').closest('article')).not.toBeNull()
  })

  it('project write-up page', async () => {
    render(await ProjectPage({ params: Promise.resolve({ slug: 'cybond' }) }))
    expect(screen.getByText('writeup body').closest('article')).not.toBeNull()
  })

  it('writing piece page', async () => {
    render(await WritingPiecePage({ params: Promise.resolve({ slug: 'almost' }) }))
    expect(screen.getByText('piece body').closest('article')).not.toBeNull()
  })
})
