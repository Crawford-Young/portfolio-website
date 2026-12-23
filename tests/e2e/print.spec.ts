import { test, expect, type Page } from '@playwright/test'

// Letter at 96 dpi with the browser's default 0.4in margins.
const PRINT_AREA = { width: 740, height: 980 }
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
    return Math.min(...contrasts)
  })
}

test.use({ viewport: PRINT_AREA })

for (const theme of ['dark', 'light'] as const) {
  test(`experience prints dark text and no site menu from the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme)
    await page.goto('/experience')
    await expect(page.locator('html')).toHaveClass(new RegExp(`\\b${theme}\\b`))
    await page.emulateMedia({ media: 'print' })

    expect(await lowestContrastOnPaper(page)).toBeGreaterThanOrEqual(WCAG_AA_CONTRAST)
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    for (const chrome of await page.locator('header, footer').all())
      await expect(chrome).toBeHidden()
  })
}

test('experience prints on two pages', async ({ page }) => {
  await page.goto('/experience')
  const pdf = (await page.pdf({ format: 'Letter' })).toString('latin1')
  expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(2)
})
