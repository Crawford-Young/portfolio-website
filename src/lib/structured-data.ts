import { SHARE_IMAGE, SITE_NAME } from '@/lib/page-metadata'
import { SITE_URL } from '@/lib/site-routes'

// Profiles the site already links to (contact page, footer, hobbies).
const PROFILE_URLS: readonly string[] = [
  'https://github.com/Crawford-Young',
  'https://www.linkedin.com/in/crawford-young/',
  'https://substack.com/@crawfordyoung',
  'https://www.chess.com/member/carsickyak',
]

const PERSON_ID = `${SITE_URL}/#person`

const PERSON = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: SITE_NAME,
  url: SITE_URL,
  sameAs: PROFILE_URLS,
} as const

export const homeStructuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      publisher: { '@id': PERSON_ID },
    },
    PERSON,
  ],
} as const

export interface PieceInfo {
  // Article for a project write-up, Collection for a set of poems.
  readonly type: 'Article' | 'Collection' | 'ShortStory'
  readonly title: string
  readonly description: string
  readonly path: string
  readonly hub: { readonly title: string; readonly path: string }
}

// One project or writing page: the piece itself, and its place under its hub.
export function pieceStructuredData({ type, title, description, path, hub }: PieceInfo): object {
  const url = `${SITE_URL}${path}`
  const trail = [
    { name: SITE_NAME, item: SITE_URL },
    { name: hub.title, item: `${SITE_URL}${hub.path}` },
    { name: title, item: url },
  ]
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': type,
        '@id': `${url}#piece`,
        name: title,
        headline: title,
        description,
        url,
        image: `${SITE_URL}${SHARE_IMAGE.url}`,
        inLanguage: 'en',
        author: PERSON,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((step, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          ...step,
        })),
      },
    ],
  }
}

export const aboutStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${SITE_URL}/about`,
  mainEntity: PERSON,
} as const

// `<` is escaped so no value can close the <script> tag the JSON is served in.
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
