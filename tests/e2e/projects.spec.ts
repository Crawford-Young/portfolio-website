import { expect, test } from '@playwright/test'

const PHONE = { width: 390, height: 844 }
const READABLE_HEIGHT_PX = 300

test.describe('a very wide screenshot on a phone', () => {
  test.use({ viewport: PHONE })

  test('is tall enough to read and scrolls sideways by keyboard, inside its own frame', async ({
    page,
  }) => {
    await page.goto('/projects/edge-deck')
    const frame = page.getByRole('group', { name: 'Screenshot' })
    const picture = await frame.locator('img').boundingBox()
    expect(picture!.height).toBeGreaterThan(READABLE_HEIGHT_PX)
    expect(picture!.width).toBeGreaterThan(PHONE.width)

    await frame.focus()
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => frame.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(PHONE.width)
  })
})
