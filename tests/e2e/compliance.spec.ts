import { test, expect } from '@playwright/test'

import { STORY, writingPath, writingSlugs } from '@/data/writing'
import { projects } from '@/data/projects'
import { SITE_URL, siteRoutes } from '@/lib/site-routes'

const PUBLISHER_LINE = 'google.com, pub-4628379278051632, DIRECT, f08c47fec0942fa0'
const PUBLISHER_ID = 'ca-pub-4628379278051632'

const SHARE_IMAGE_WIDTH = 1200
const SHARE_IMAGE_HEIGHT = 630
const APPLE_ICON_SIZE = 180
const DESCRIPTION_MIN_LENGTH = 70

// The content of a <meta> tag in raw served html, which is what a link-preview bot reads.
function metaContent(html: string, name: string): string | undefined {
  return new RegExp(`<meta (?:name|property)="${name}" content="([^"]*)"`).exec(html)?.[1]
}

interface PngSize {
  readonly width: number
  readonly height: number
}

// A PNG opens with an 8-byte signature, then the IHDR chunk: width and height are the
// big-endian 32-bit integers at bytes 16 and 20.
const PNG_SIGNATURE = '89504e470d0a1a0a'
const PNG_WIDTH_OFFSET = 16
const PNG_HEIGHT_OFFSET = 20

function pngSize(body: Buffer): PngSize {
  expect(body.toString('hex', 0, PNG_SIGNATURE.length / 2)).toBe(PNG_SIGNATURE)
  return {
    width: body.readUInt32BE(PNG_WIDTH_OFFSET),
    height: body.readUInt32BE(PNG_HEIGHT_OFFSET),
  }
}

test('ads.txt serves the publisher line as plain text', async ({ request }) => {
  const response = await request.get('/ads.txt')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toContain('text/plain')
  expect(await response.text()).toContain(PUBLISHER_LINE)
})

test('robots.txt is served and references the sitemap', async ({ request }) => {
  const response = await request.get('/robots.txt')
  expect(response.status()).toBe(200)
  expect(await response.text()).toContain('Sitemap:')
})

test('sitemap.xml is served and lists the privacy page', async ({ request }) => {
  const response = await request.get('/sitemap.xml')
  expect(response.status()).toBe(200)
  expect(await response.text()).toContain('/privacy')
})

test('privacy page is reachable', async ({ page }) => {
  await page.goto('/privacy')
  await expect(page.getByRole('heading', { name: /privacy policy/i, level: 1 })).toBeVisible()
})

test('contact page is reachable', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('heading', { name: /contact/i, level: 1 })).toBeVisible()
})

test('debug routes are gone', async ({ request }) => {
  expect((await request.get('/sentry-example-page')).status()).toBe(404)
})

test('the Go health route answers from the Go runtime, uncached', async ({ request }) => {
  const response = await request.get('/api/go-health')

  expect(response.status()).toBe(200)
  expect(response.headers()['cache-control']).toBe('no-store')
  expect(await response.json()).toEqual({ ok: true, runtime: 'go' })
})

test('unknown paths return a real 404 status', async ({ request }) => {
  expect((await request.get('/definitely-not-a-real-page')).status()).toBe(404)
})

for (const path of ['/nope', '/writing/nope', '/projects/nope']) {
  test(`${path} is titled as not found`, async ({ page }) => {
    await page.goto(path)
    await expect(page).toHaveTitle('Not found | Crawford Young')
  })
}

// metadataBase alone emits NOTHING — it only resolves relative urls inside other
// metadata fields, so without an openGraph block this page advertised no canonical
// origin at all. That absence reads as clean to any check looking for a WRONG
// origin, which is why it survived the whole W1 wave.
test('canonical metadata advertises the production origin', async ({ page }) => {
  await page.goto('/')
  const ogUrl = await page.locator('meta[property="og:url"]').getAttribute('content')
  expect(ogUrl).toBe(SITE_URL)
})

// The adsbygoogle loader is strategy="lazyOnload", so it exists only once JS has
// run. This meta tag is in the SERVED html, so verification never depends on the
// crawler executing anything. Asserted against the raw response body for that
// reason — a rendered-DOM check here would pass on the loader alone.
test('the adsense account is verifiable without javascript', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain(`name="google-adsense-account" content="${PUBLISHER_ID}"`)
})

// Every page advertises its OWN url. A page that only inherits the root
// openGraph block serves og:url = SITE_URL and no canonical link, so crawlers
// see it as a second copy of the home page. Driven by siteRoutes(), so a new
// route is guarded the moment it joins the sitemap. Asserted on the raw served
// html, which is what a crawler reads.
for (const route of siteRoutes()) {
  test(`${route} advertises its own canonical url`, async ({ request }) => {
    const expected = route === '/' ? SITE_URL : `${SITE_URL}${route}`
    const html = await (await request.get(route)).text()
    expect(html).toContain(`<link rel="canonical" href="${expected}"/>`)
    expect(html).toContain(`<meta property="og:url" content="${expected}"/>`)
  })

  // React streams a large Suspense boundary as hidden html that an inline script reveals, even
  // when nothing suspends. Without javascript that part of the page never appears.
  test(`${route} serves no streamed html that needs javascript to show`, async ({ request }) => {
    const html = await (await request.get(route)).text()
    expect(html).not.toMatch(/ id="S:/)
  })

  // A page's own openGraph block replaces the root layout's, image included, so a share
  // image that works on the home page proves nothing about the others.
  test(`${route} serves a large link preview`, async ({ request }) => {
    const html = await (await request.get(route)).text()
    const image = `${SITE_URL}/opengraph-image`
    expect(metaContent(html, 'og:image')).toBe(image)
    expect(metaContent(html, 'og:image:width')).toBe(String(SHARE_IMAGE_WIDTH))
    expect(metaContent(html, 'og:image:height')).toBe(String(SHARE_IMAGE_HEIGHT))
    expect(metaContent(html, 'og:image:alt')).toContain('Crawford Young')
    expect(metaContent(html, 'twitter:card')).toBe('summary_large_image')
    expect(metaContent(html, 'twitter:image')).toBe(image)
    expect(metaContent(html, 'og:title')).toContain('Crawford Young')
    expect(metaContent(html, 'twitter:title')).toBe(metaContent(html, 'og:title'))
    expect(metaContent(html, 'description')?.length).toBeGreaterThanOrEqual(DESCRIPTION_MIN_LENGTH)
  })
}

test('the share image is a 1200x630 png', async ({ request }) => {
  const response = await request.get('/opengraph-image')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('image/png')
  expect(pngSize(await response.body())).toEqual({
    width: SHARE_IMAGE_WIDTH,
    height: SHARE_IMAGE_HEIGHT,
  })
})

test('the apple touch icon is linked and is a 180x180 png', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const link = /<link rel="apple-touch-icon" href="([^"]+)"[^>]*>/.exec(html)
  expect(link?.[0]).toContain(`sizes="${APPLE_ICON_SIZE}x${APPLE_ICON_SIZE}"`)
  expect(link?.[1]).toMatch(/^\/apple-icon(\?|$)/)
  const response = await request.get(link?.[1] ?? '')
  expect(response.status()).toBe(200)
  expect(response.headers()['content-type']).toBe('image/png')
  expect(pngSize(await response.body())).toEqual({
    width: APPLE_ICON_SIZE,
    height: APPLE_ICON_SIZE,
  })
})

interface JsonLdNode {
  readonly '@type': string
  readonly url: string
}

interface JsonLdData extends JsonLdNode {
  readonly '@context': string
  readonly '@graph': readonly JsonLdNode[]
}

// The page's one json-ld block, read from the raw served html.
function jsonLd(html: string): JsonLdData {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)]
  expect(blocks).toHaveLength(1)
  return JSON.parse(blocks[0][1]) as JsonLdData
}

const PIECES: readonly (readonly [route: string, type: string])[] = [
  ...projects.map((project) => [`/projects/${project.slug}`, 'Article'] as const),
  ...writingSlugs().map(
    (slug) => [writingPath(slug), slug === STORY.slug ? 'ShortStory' : 'Collection'] as const
  ),
]

for (const [route, type] of PIECES) {
  test(`${route} serves its own json-ld and breadcrumb`, async ({ request }) => {
    const [piece, breadcrumb] = jsonLd(await (await request.get(route)).text())['@graph']
    expect(piece['@type']).toBe(type)
    expect(piece.url).toBe(`${SITE_URL}${route}`)
    expect(breadcrumb['@type']).toBe('BreadcrumbList')
  })
}

test('the about page serves json-ld for the person', async ({ request }) => {
  expect(jsonLd(await (await request.get('/about')).text())['@type']).toBe('ProfilePage')
})

test('the home page serves one json-ld block with the site and the person', async ({ request }) => {
  const data = jsonLd(await (await request.get('/')).text())
  expect(data['@context']).toBe('https://schema.org')
  expect(data['@graph'].map((node) => node['@type'])).toEqual(['WebSite', 'Person'])
  for (const node of data['@graph']) expect(node.url).toBe(SITE_URL)
})

test('the home page title says what the site is', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(/<title>([^<]*)<\/title>/.exec(html)?.[1]).toMatch(/^Crawford Young \| .*portfolio/)
})

// The served CSP must let the AdSense loader, its ad iframes and its requests through.
// Before this, script-src was 'self' only: the verification meta tag still worked, but
// the browser refused adsbygoogle.js and no ad could ever render. Asserted on the real
// response header, since next.config.ts is what applies the policy.
test('the served CSP lets AdSense load, frame and connect', async ({ request }) => {
  const csp = (await request.get('/')).headers()['content-security-policy'] ?? ''
  const directive = (name: string): string =>
    csp
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${name} `)) ?? ''
  expect(directive('script-src')).toContain('https://pagead2.googlesyndication.com')
  expect(directive('frame-src')).toContain('https://*.googlesyndication.com')
  expect(directive('frame-src')).toContain('https://*.doubleclick.net')
  expect(directive('connect-src')).toContain('https://*.googlesyndication.com')
  expect(directive('default-src')).toBe("default-src 'self'")
})
