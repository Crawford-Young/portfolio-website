import { test, expect, type Page } from '@playwright/test'

// Each width shows one of the two menu bars, so hiding it for print is what the test sees.
// Portrait paper is narrower than `md`, so it gets the phone bar.
const DESKTOP = { width: 1280, height: 900 }
const PORTRAIT_PAPER = { width: 740, height: 900 }
const WCAG_AA_CONTRAST = 4.5

/** Lowest contrast against white paper of any text shown inside `main`. */
async function lowestContrastOnPaper(page: Page): Promise<number> {
  return page.evaluate(() => {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const contrastOnWhite = (color: string): number => {
      canvas.fillStyle = 'white'
      canvas.fillRect(0, 0, 1, 1)
      canvas.fillStyle = color
      canvas.fillRect(0, 0, 1, 1)
      const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((value) => {
        const channel = value / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      })
      return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
    }
    const walker = document.createTreeWalker(document.querySelector('main')!, NodeFilter.SHOW_TEXT)
    const contrasts: number[] = []
    while (walker.nextNode()) {
      const element = walker.currentNode.parentElement!
      if (walker.currentNode.textContent!.trim() && element.checkVisibility())
        contrasts.push(contrastOnWhite(getComputedStyle(element).color))
    }
    return contrasts.length > 0 ? Math.min(...contrasts) : 0
  })
}

test.use({ viewport: DESKTOP })

for (const theme of ['dark', 'light'] as const) {
  test(`experience prints dark text and no site menu from the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    await page.goto('/experience')
    await expect(page.locator('html')).toHaveClass(new RegExp(`\\b${theme}\\b`))
    await page.emulateMedia({ media: 'print' })

    expect(await lowestContrastOnPaper(page)).toBeGreaterThanOrEqual(WCAG_AA_CONTRAST)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(page.locator('header, footer')).toHaveCount(3)
    for (const viewport of [DESKTOP, PORTRAIT_PAPER]) {
      await page.setViewportSize(viewport)
      for (const chrome of await page.locator('header, footer').all())
        await expect(chrome).toBeHidden()
    }
  })
}

// The pointer glow lies over the heading, and Chromium prints it as a blank white block.
for (const path of ['/projects', '/writing']) {
  test(`${path} prints its heading without the glow over it`, async ({ page }) => {
    await page.goto(path)
    const glow = page.locator('main [style*="radial-gradient(700px"]')
    await expect(glow).toBeVisible()
    await page.emulateMedia({ media: 'print' })
    await expect(glow).toBeHidden()
  })
}
