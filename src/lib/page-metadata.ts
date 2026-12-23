import type { Metadata } from 'next'

export const SITE_NAME = 'Crawford Young'
export const SITE_TITLE = `${SITE_NAME} | Software engineer portfolio and writing`

export const SITE_DESCRIPTION =
  'AI products and developer tools by Crawford Young — Cybond, @crawfordyoung/ui, and more. Shipped, tested, and live.'

// The home page's hero line, repeated on the share image.
export const SHARE_TAGLINE = 'I build AI products and developer tools.'

// The one image every page shares, rendered by src/app/opengraph-image.tsx. The url stays
// relative: `metadataBase` in the root layout resolves it against SITE_URL.
export const SHARE_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: `${SITE_NAME}. ${SHARE_TAGLINE}`,
  type: 'image/png',
} as const

// Set once in the root layout and inherited, because no page exports its own `twitter`.
// Next fills the card's title, description and image from each page's openGraph block.
export const TWITTER: Metadata['twitter'] = { card: 'summary_large_image' }

export interface PageInfo {
  readonly title: string
  readonly description: string
  readonly path: string
  readonly type: 'website' | 'article' | 'profile'
}

// A page's openGraph block replaces the root layout's rather than merging with it, so the
// image has to be in every block.
export function openGraph({ title, description, path, type }: PageInfo): Metadata['openGraph'] {
  return { title, description, url: path, siteName: SITE_NAME, type, images: [SHARE_IMAGE] }
}

// Used by the root layout (for pages without a block, like the 404) and again by the home
// page. In the layout Next swaps in its own link to opengraph-image.tsx, whose host depends
// on the environment (localhost in dev, the preview url on Vercel); a page's block is served
// as written, so the home page's image is on SITE_URL everywhere.
export const SITE_OPEN_GRAPH: Metadata['openGraph'] = openGraph({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: '/',
  type: 'website',
})

// The preview's title carries the name, as the browser tab's does through the layout's
// template: many apps show a shared link's title and leave out the site name.
export function pageMetadata(page: PageInfo): Metadata {
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.path },
    openGraph: openGraph({ ...page, title: `${page.title} | ${SITE_NAME}` }),
  }
}
