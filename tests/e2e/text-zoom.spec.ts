import { expect, test, type Page } from '@playwright/test'
import { siteRoutes } from '../../src/lib/site-routes'

// WCAG 1.4.4: text enlarged to 200% must stay readable. Doubling the root font size is what a
// browser's font-size setting does: every rem follows it and px does not.
const LARGE_TEXT_CSS = 'html { font-size: 200% !important; }'
const PHONES = [390, 360, 320] as const
const PHONE_HEIGHT = 844
// Any address the site doesn't have shows the 404 page.
const UNKNOWN_PATH = '/no-such-page'
// Sub-pixel rounding.
const TOLERANCE_PX = 1

// Text, links, buttons and icons that end outside the screen, outside a parent that clips them or
// across a parent's border. Clipped content adds nothing to the page's scroll width, so each piece is measured itself.
async function cutOff(page: Page): Promise<string[]> {
  return page.evaluate((tolerance) => {
    const found: string[] = []
    const check = (box: DOMRect, parent: Element | null, name: string): void => {
      if (box.width === 0) return
      let left = 0
      let right = window.innerWidth
      for (let up = parent; up && up !== document.body; up = up.parentElement) {
        const { overflowX, borderRightWidth } = getComputedStyle(up)
        // What is inside a sideways scroller can be scrolled to.
        if (/auto|scroll/.test(overflowX) && up.scrollWidth > up.clientWidth) return
        if (overflowX === 'visible' && parseFloat(borderRightWidth) === 0) continue
        const edge = up.getBoundingClientRect()
        left = Math.max(left, edge.left)
        right = Math.min(right, edge.right)
      }
      if (box.left < left - tolerance || box.right > right + tolerance)
        found.push(`${Math.round(box.left)}..${Math.round(box.right)} ${name.trim()}`)
    }
    for (const control of document.body.querySelectorAll('a, button, summary, svg.lucide')) {
      if (control.closest('.sr-only') || !control.checkVisibility()) continue
      const name = control.getAttribute('aria-label') ?? control.textContent
      check(control.getBoundingClientRect(), control.parentElement, `<${control.tagName}> ${name}`)
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent || !node.textContent?.trim()) continue
      if (parent.closest('script, style, noscript, .sr-only') || !parent.checkVisibility()) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      check(range.getBoundingClientRect(), parent, node.textContent)
    }
    return found
  }, TOLERANCE_PX)
}

// Words in headings, lists, links, buttons and disclosure rows that are split over two lines.
// Web and mail addresses may split.
async function splitWords(page: Page): Promise<string[]> {
  return page.evaluate((tolerance) => {
    const found: string[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent?.closest('h1, h2, h3, li, a, button, summary')) continue
      if (parent.closest('.sr-only') || !parent.checkVisibility()) continue
      for (const word of (node.textContent ?? '').matchAll(/[^\s\-–—]+/g)) {
        if (/[.@/]\w/.test(word[0])) continue
        const range = document.createRange()
        range.setStart(node, word.index)
        range.setEnd(node, word.index + word[0].length)
        const tops = [...range.getClientRects()].map((rect) => rect.top)
        if (Math.max(...tops) - Math.min(...tops) > tolerance) found.push(word[0])
      }
    }
    return found
  }, TOLERANCE_PX)
}

test.use({ reducedMotion: 'reduce' })

for (const width of PHONES) {
  test.describe(`text at 200% on a ${width}px phone`, () => {
    test.use({ viewport: { width, height: PHONE_HEIGHT } })

    for (const route of [...siteRoutes(), UNKNOWN_PATH]) {
      test(`${route} keeps its text whole and on the screen`, async ({ page }) => {
        await page.goto(route)
        await page.addStyleTag({ content: LARGE_TEXT_CSS })
        await page.evaluate(async () => {
          // One group opens one item at a time; without the group they all open together.
          for (const item of document.querySelectorAll('details')) {
            item.removeAttribute('name')
            item.open = true
          }
          await document.fonts.ready
        })

        expect.soft(await cutOff(page)).toEqual([])
        expect.soft(await splitWords(page)).toEqual([])
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
        expect(scrollWidth).toBeLessThanOrEqual(width + TOLERANCE_PX)
      })
    }

    test('the open menu keeps its text whole and on the screen', async ({ page }) => {
      await page.goto('/')
      await page.addStyleTag({ content: LARGE_TEXT_CSS })
      await page.evaluate(() => document.fonts.ready)
      await page.getByRole('button', { name: 'Open menu' }).click()
      const links = page.getByRole('dialog').getByRole('navigation').getByRole('link')
      await expect(links.first()).toBeFocused()

      expect.soft(await cutOff(page)).toEqual([])
      expect.soft(await splitWords(page)).toEqual([])
      await links.last().focus()
      await expect(links.last()).toBeInViewport({ ratio: 1 })
    })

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
