import { describe, it, expect, vi } from 'vitest'
import { SHARE_IMAGE, SITE_TITLE, TWITTER, openGraph, pageMetadata } from '@/lib/page-metadata'
import { metadata as contact } from '@/app/contact/page'
import { metadata as about } from '@/app/about/page'

vi.mock('@/content/about.mdx', () => ({ default: () => null }))

const DESCRIPTION_MIN = 110
const DESCRIPTION_MAX = 160

const PAGE = {
  title: 'A page',
  description: 'What the page is about.',
  path: '/a-page',
  type: 'article',
} as const

describe('openGraph', () => {
  it('carries the page, a relative url and the shared image', () => {
    expect(openGraph(PAGE)).toEqual({
      title: 'A page',
      description: 'What the page is about.',
      url: '/a-page',
      siteName: 'Crawford Young',
      type: 'article',
      images: [SHARE_IMAGE],
    })
  })
})

describe('pageMetadata', () => {
  it('points the canonical link and og:url at the same path', () => {
    const metadata = pageMetadata(PAGE)
    expect(metadata.title).toBe('A page')
    expect(metadata.description).toBe('What the page is about.')
    expect(metadata.alternates).toEqual({ canonical: '/a-page' })
    expect(metadata.openGraph).toEqual(openGraph({ ...PAGE, title: 'A page | Crawford Young' }))
  })
})

describe('share image', () => {
  it('is a large 1200x630 card with alt text', () => {
    expect(SHARE_IMAGE).toMatchObject({ url: '/opengraph-image', width: 1200, height: 630 })
    expect(SHARE_IMAGE.alt).toContain('Crawford Young')
    expect(TWITTER).toEqual({ card: 'summary_large_image' })
  })
})

describe('search copy', () => {
  it('the site title says more than the name', () => {
    expect(SITE_TITLE).toMatch(/^Crawford Young \| .*portfolio/)
  })

  it.each([
    ['/contact', contact],
    ['/about', about],
  ])('%s has a full-length description', (_route, metadata) => {
    const length = metadata.description?.length ?? 0
    expect(length).toBeGreaterThanOrEqual(DESCRIPTION_MIN)
    expect(length).toBeLessThanOrEqual(DESCRIPTION_MAX)
  })
})
