import { expect, test, type Page } from '@playwright/test'
import { siteRoutes } from '../../src/lib/site-routes'

// WCAG 1.4.4: text enlarged to 200% must stay readable. Doubling the root font size is what a
// browser's or phone's own text-size setting does, so every rem follows it and px does not.
const LARGE_TEXT_CSS = 'html { font-size: 200% !important; }'
const PHONES = [390, 360] as const
const PHONE_HEIGHT = 844
// Sub-pixel rounding.
const TOLERANCE_PX = 1

// Text that starts or ends outside the screen. A clipping parent hides the overflow from the page's
// scroll width, so each run of text is measured itself.
async function textOffScreen(page: Page): Promise<string[]> {
  return page.evaluate((tolerance) => {
    const found: string[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent || !node.textContent?.trim()) continue
      if (parent.closest('script, style, noscript, .sr-only') || !parent.checkVisibility()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      const box = range.getBoundingClientRect()
      if (box.width === 0) continue
      if (box.left < -tolerance || box.right > window.innerWidth + tolerance)
        found.push(`${Math.round(box.left)}..${Math.round(box.right)} ${node.textContent.trim()}`)
    }
    return found
  }, TOLERANCE_PX)
}

test.use({ reducedMotion: 'reduce' })

for (const width of PHONES) {
  test.describe(`text at 200% on a ${width}px phone`, () => {
    test.use({ viewport: { width, height: PHONE_HEIGHT } })

    for (const route of siteRoutes()) {
      test(`${route} keeps its text on the screen`, async ({ page }) => {
        await page.goto(route)
        await page.addStyleTag({ content: LARGE_TEXT_CSS })
        await page.evaluate(() => document.fonts.ready)

        expect(await textOffScreen(page)).toEqual([])
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
        expect(scrollWidth).toBeLessThanOrEqual(width + TOLERANCE_PX)
      })
    }

    test('the headline never breaks inside a word', async ({ page }) => {
      await page.goto('/')
      await page.addStyleTag({ content: LARGE_TEXT_CSS })
      await page.evaluate(() => document.fonts.ready)

      const brokenWords = await page
        .locator('h1 span[aria-hidden="true"] > span')
        .evaluateAll((words) =>
          words
            .filter((word) => {
              const tops = [...word.querySelectorAll('.split-letter')].map(
                (letter) => letter.getBoundingClientRect().top
              )
              return Math.max(...tops) - Math.min(...tops) > 1
            })
            .map((word) => word.textContent)
        )
      expect(brokenWords).toEqual([])
    })
  })
}
