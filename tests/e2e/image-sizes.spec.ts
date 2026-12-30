import { test, expect, type Page } from '@playwright/test'
import { imageConfigDefault } from 'next/dist/shared/lib/image-config'
import { projects } from '@/data/projects'
import { siteRoutes } from '@/lib/site-routes'
import nextConfig from '../../next.config'

// next/image `sizes` is a hand-computed claim about layout ("this image is N px wide at this
// viewport"). Unit tests can only pin the literal string; nothing fails when a layout change
// makes it wrong, and a wrong `sizes` silently serves an oversized (or blurry) candidate.
// This reads the REAL rendered width at three viewports and two pixel ratios and checks the
// declared slot against it.
//
// Why the code uses calc() on phones: Next's get-img-props scans `sizes` with
// /(^|\s)(1?\d?\d)vw/ and, on a match, drops every candidate narrower than the smallest
// matched percentage of the smallest device size (640). A bare `100vw` matches, so phones
// get nothing under 640w. `vw` after `(` does not match, so calc(100vw - Npx) keeps the small
// candidates. That is a regex quirk, not a documented contract. The candidate check below is
// what notices if a Next upgrade changes it: it compares the browser's choice against Next's
// FULL candidate list (next.config's images overrides, else Next's defaults), so a dropped small candidate fails even when the slot is right.

const VIEWPORT_WIDTHS = [390, 800, 1280] as const
const DEVICE_PIXEL_RATIOS = [1, 2] as const
const VIEWPORT_HEIGHT = 900
// Routes that render an img[sizes]. The guard test at the bottom fails if another route does.
const SIZED_ROUTES: readonly string[] = [
  '/',
  '/hobbies',
  ...projects.filter((p) => p.screenshot).map((p) => `/projects/${p.slug}`),
]
// Every sized image sits in a box with borders the class list doesn't name, and the `sizes`
// values subtract them, so slot and rendered width agree to the pixel. The 1px allows only
// layout rounding; a real layout change (a padding edit is 8-48px) is far outside it.
const SLOT_TOLERANCE_PX = 1
// Browsers report whole-pixel natural sizes, so a small resized copy is off by up to about 1%.
const SHAPE_TOLERANCE = 0.02
// Float noise on rendered width * DPR, in device pixels. Separate from the CSS-px slot
// tolerance: the sufficiency check is about candidate widths, not layout.
const DEVICE_PX_EPSILON = 0.01

// Next's candidate list: its own defaults, overridden by whatever next.config.ts sets under
// `images` (Next replaces the default array wholesale; it does not merge arrays).
const configuredImages = nextConfig.images ?? {}
const ALL_CANDIDATES: readonly number[] = [
  ...(configuredImages.imageSizes ?? imageConfigDefault.imageSizes),
  ...(configuredImages.deviceSizes ?? imageConfigDefault.deviceSizes),
].sort((a, b) => a - b)

interface ImageProbe {
  readonly src: string
  readonly sizes: string
  readonly renderedWidth: number
  readonly slotWidth: number | null
  readonly currentSrc: string
  readonly srcsetWidths: readonly number[]
  readonly dpr: number
  readonly declaredRatio: number
  readonly naturalRatio: number
}

async function probeImages(page: Page): Promise<readonly ImageProbe[]> {
  // Lazy images only choose a candidate once near the viewport.
  const handles = await page.locator('img[sizes]').all()
  for (const handle of handles) await handle.scrollIntoViewIfNeeded()
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll<HTMLImageElement>('img[sizes]')).every(
      (img) => img.complete && img.currentSrc !== ''
    )
  )
  return page.evaluate(() => {
    const splitTopLevel = (value: string): string[] => {
      const parts: string[] = []
      let depth = 0
      let current = ''
      for (const ch of value) {
        if (ch === '(') depth++
        if (ch === ')') depth--
        if (ch === ',' && depth === 0) {
          parts.push(current.trim())
          current = ''
        } else current += ch
      }
      if (current.trim()) parts.push(current.trim())
      return parts
    }
    // Evaluate the slot the way the browser does: first entry whose media condition matches,
    // else the last (condition-less) entry. Lengths are resolved by letting the browser lay
    // out a probe element with that width, so calc() and vw need no hand parser.
    const slotFor = (sizes: string): number | null => {
      const entries = splitTopLevel(sizes)
      for (const entry of entries) {
        const match = /^(\(.*\))\s+(.+)$/.exec(entry)
        if (match && !window.matchMedia(match[1]).matches) continue
        const length = match ? match[2] : entry
        const probe = document.createElement('div')
        probe.style.cssText = `position:absolute;visibility:hidden;height:0;width:${length}`
        document.body.appendChild(probe)
        const width = probe.getBoundingClientRect().width
        probe.remove()
        return width
      }
      return null
    }
    return Array.from(document.querySelectorAll<HTMLImageElement>('img[sizes]')).map((img) => ({
      src: img.getAttribute('src') ?? '',
      sizes: img.sizes,
      renderedWidth: img.getBoundingClientRect().width,
      slotWidth: slotFor(img.sizes),
      currentSrc: img.currentSrc,
      srcsetWidths: img.srcset
        .split(',')
        .map((candidate) => Number(/\s(\d+)w\s*$/.exec(candidate.trim())?.[1]))
        .filter((w) => Number.isFinite(w) && w > 0),
      dpr: window.devicePixelRatio,
      declaredRatio: Number(img.getAttribute('width')) / Number(img.getAttribute('height')),
      naturalRatio: img.naturalWidth / img.naturalHeight,
    }))
  })
}

for (const dpr of DEVICE_PIXEL_RATIOS) {
  for (const width of VIEWPORT_WIDTHS) {
    test.describe(`@${width} DPR ${dpr}`, () => {
      test.use({
        viewport: { width, height: VIEWPORT_HEIGHT },
        deviceScaleFactor: dpr,
        reducedMotion: 'reduce',
      })

      for (const route of SIZED_ROUTES) {
        test(`${route}: next/image sizes matches the rendered width`, async ({ page }) => {
          await page.goto(route)
          const images = await probeImages(page)
          expect(images.length, `${route} has no img[sizes] to check`).toBeGreaterThan(0)
          if (route === '/') {
            expect(images.some((i) => i.src.includes('profilePic'))).toBe(true)
            expect(images.length).toBeGreaterThan(1) // avatar + at least one flagship shot
          }

          for (const image of images) {
            const chosen = Number(new URL(image.currentSrc).searchParams.get('w'))
            const label = `${image.src} (chose ${chosen}w) sizes="${image.sizes}"`
            expect(image.slotWidth, `${label}: no sizes entry matched`).not.toBeNull()
            expect(
              Math.abs((image.slotWidth ?? 0) - image.renderedWidth),
              `${label}: slot ${image.slotWidth}px vs rendered ${image.renderedWidth}px`
            ).toBeLessThanOrEqual(SLOT_TOLERANCE_PX)

            // Screenshot sizes are typed by hand in src/data/projects.ts; a wrong one makes the page
            // jump when the picture loads.
            if (image.src.includes('screenshots')) {
              expect(
                Math.abs(image.declaredRatio / image.naturalRatio - 1),
                `${label}: declared shape ${image.declaredRatio} vs real ${image.naturalRatio}`
              ).toBeLessThanOrEqual(SHAPE_TOLERANCE)
            }

            // The smallest candidate Next could ever offer that is sharp enough must be in the
            // emitted srcset AND be the one the browser picked. Checked against Next's full
            // list, not the emitted srcset, so a quirk that drops small candidates can't hide.
            const needed = image.renderedWidth * image.dpr
            const ideal = ALL_CANDIDATES.find((w) => w >= needed - DEVICE_PX_EPSILON)
            expect(ideal, `${label}: no candidate covers ${needed}px`).toBeDefined()
            expect(
              image.srcsetWidths,
              `${label}: srcset is missing the ideal ${ideal}w candidate for ${needed}px`
            ).toContain(ideal)
            expect(chosen, `${label}: wanted ${ideal}w for ${needed}px`).toBe(ideal)
          }
        })
      }
    })
  }
}

test('every page that renders a sized image is covered above', async ({ page }) => {
  test.setTimeout(180_000)
  const uncovered: string[] = []
  for (const route of siteRoutes()) {
    const response = await page.goto(route)
    expect(response?.ok(), `${route} must load before its images are counted`).toBe(true)
    const count = await page.locator('img[sizes]').count()
    if (count > 0 && !SIZED_ROUTES.includes(route)) uncovered.push(route)
  }
  expect(uncovered, 'routes with img[sizes] missing from SIZED_ROUTES').toEqual([])
  for (const route of SIZED_ROUTES) expect(siteRoutes()).toContain(route)
})

test('a browser that takes AVIF is sent AVIF', async ({ request }) => {
  const response = await request.get('/_next/image?url=%2Foutdoors.jpeg&w=640&q=75', {
    headers: { accept: 'image/avif,image/webp' },
  })
  expect(response.headers()['content-type']).toBe('image/avif')
})
