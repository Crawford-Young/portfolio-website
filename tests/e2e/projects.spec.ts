import { expect, test, type Page } from '@playwright/test'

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

/** Where the page stands once a smooth scroll has ended; one still running can undo the next. */
async function restingPlace(page: Page): Promise<number> {
  let place = -1
  await expect
    .poll(async () => {
      const last = place
      place = await page.evaluate(() => window.scrollY)
      return place === last
    })
    .toBe(true)
  return place
}

for (const width of [390, 1440]) {
  test(`the Back button returns to the same place in the list at ${width}px`, async ({ page }) => {
    // Firefox restores the position while the shorter project page is still showing, so it
    // gets cut off. This browser does not, so turn its own restoring off: only the site's is left.
    await page.addInitScript(() => {
      history.scrollRestoration = 'manual'
    })
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/projects')
    const link = page.locator('main a[href^="/projects/"]').last()
    await link.scrollIntoViewIfNeeded()
    const scrollY = (): Promise<number> => page.evaluate(() => window.scrollY)
    await expect.poll(scrollY).toBeGreaterThan(0)
    const before = await restingPlace(page)

    await link.click()
    await expect(page).toHaveURL(/\/projects\/.+/)
    await expect.poll(scrollY).toBe(0)
    await page.goBack()
    await expect(page).toHaveURL(/\/projects$/)
    await expect.poll(scrollY).toBe(before)
  })
}

test('a jump link jumps again when it is clicked twice', async ({ page }) => {
  await page.goto('/projects')
  const games = page.getByRole('link', { name: 'Games', exact: true })
  const scrollY = (): Promise<number> => page.evaluate(() => window.scrollY)
  await games.click()
  await expect(page.locator('#games')).toBeInViewport()
  await restingPlace(page)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect.poll(scrollY).toBe(0)
  await games.click()
  await expect.poll(scrollY).toBeGreaterThan(500)
  await expect(page.locator('#games')).toBeInViewport()
})
