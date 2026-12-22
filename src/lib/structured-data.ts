import { SITE_NAME } from '@/lib/page-metadata'
import { SITE_URL } from '@/lib/site-routes'

// Profiles the site already links to (contact page, footer, hobbies).
const PROFILE_URLS: readonly string[] = [
  'https://github.com/Crawford-Young',
  'https://www.linkedin.com/in/crawford-young/',
  'https://substack.com/@crawfordyoung',
  'https://www.chess.com/member/carsickyak',
]

const PERSON_ID = `${SITE_URL}/#person`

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
    {
      '@type': 'Person',
      '@id': PERSON_ID,
      name: SITE_NAME,
      url: SITE_URL,
      sameAs: PROFILE_URLS,
    },
  ],
} as const

// `<` is escaped so no value can close the <script> tag the JSON is served in.
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
