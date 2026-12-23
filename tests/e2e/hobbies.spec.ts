import { expect, test, type Page } from '@playwright/test'

import { hobbies } from '@/data/hobbies'

// Details with a link render as links; the rest are disclosures.
const LISTS = hobbies.map((hobby) => hobby.details.filter((detail) => !detail.href))
const ITEMS = LISTS.flat()

const summaryOf = (page: Page, label: string) =>
  page.getByRole('main').locator('summary').filter({ hasText: label })

const focusedSummary = (page: Page) =>
  page.evaluate(() => document.activeElement?.closest('summary')?.textContent ?? null)

for (const javaScriptEnabled of [true, false]) {
  test.describe(`javascript ${javaScriptEnabled ? 'on' : 'off'}`, () => {
    test.use({ javaScriptEnabled })

    test('every hobby detail opens from the keyboard and closes only its siblings', async ({
      page,
    }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto('/hobbies')

      await expect(page.getByRole('main').locator('details')).toHaveCount(ITEMS.length)
      for (const hobby of hobbies) {
        await expect(page.getByRole('heading', { level: 2, name: hobby.title })).toBeVisible()
        await expect(page.getByText(hobby.description)).toBeVisible()
      }

      for (const items of LISTS) {
        for (const [index, item] of items.entries()) {
          await expect(page.getByText(item.detail ?? '', { exact: true })).toBeHidden()
          await summaryOf(page, item.label).press('Enter')
          await expect(page.getByText(item.detail ?? '', { exact: true })).toBeVisible()
          if (index > 0) {
            await expect(
              page.getByText(items[index - 1].detail ?? '', { exact: true })
            ).toBeHidden()
          }
        }
      }

      // The last item of every hobby is still open: hobbies don't close each other's.
      for (const items of LISTS.filter((list) => list.length > 0)) {
        await expect(page.getByText(items.at(-1)?.detail ?? '', { exact: true })).toBeVisible()
      }
      expect(errors).toEqual([])
    })
  })
}

test('Tab stops at every hobby detail, with a visible focus ring', async ({ page }) => {
  await page.goto('/hobbies')
  const first = summaryOf(page, ITEMS[0].label)
  const unfocused = await first.evaluate((el) => getComputedStyle(el).boxShadow)

  // Start just before the first item, then only press Tab.
  await first.focus()
  await page.keyboard.press('Shift+Tab')
  const visited: (string | null)[] = []
  for (let press = 0; press < ITEMS.length * 2 && visited.length < ITEMS.length; press++) {
    await page.keyboard.press('Tab')
    const label = await focusedSummary(page)
    if (label === null) continue // a link detail between two lists
    visited.push(label)
    const ring = await page.evaluate(() => getComputedStyle(document.activeElement!).boxShadow)
    expect(ring, `${label} has a focus ring`).not.toBe(unfocused)
  }
  expect(visited).toEqual(ITEMS.map((item) => item.label))
})

test('arrow keys, Home and End move between the details of one hobby', async ({ page }) => {
  await page.goto('/hobbies')
  const labels = LISTS[0].map((item) => item.label)
  await summaryOf(page, labels[0]).focus()
  for (const [key, label] of [
    ['ArrowDown', labels[1]],
    ['ArrowUp', labels[0]],
    ['ArrowUp', labels.at(-1)],
    ['ArrowDown', labels[0]],
    ['End', labels.at(-1)],
    ['Home', labels[0]],
  ] as const) {
    await page.keyboard.press(key)
    expect(await focusedSummary(page), key).toBe(label)
  }
})

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`details ${reducedMotion === 'reduce' ? 'snap' : 'slide'} with reduced motion set to ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/hobbies')
    const item = page.getByRole('main').locator('details').first()
    const detail = page.getByText(ITEMS[0].detail ?? '', { exact: true })

    // Clicks the item and returns its height on every frame until it is at rest again.
    const heightsAfterClick = async (): Promise<number[]> => {
      const frames = await item.evaluateHandle((el) => {
        const seen: number[] = []
        const record = (): void => {
          seen.push(el.getBoundingClientRect().height)
          requestAnimationFrame(record)
        }
        record()
        return seen
      })
      await item.locator('summary').click()
      await item.evaluate((el) =>
        Promise.all(el.getAnimations({ subtree: true }).map((animation) => animation.finished))
      )
      return frames.evaluate(
        (seen) =>
          new Promise<number[]>((resolve) => requestAnimationFrame(() => resolve([...seen])))
      )
    }

    const opening = await heightsAfterClick()
    await expect(detail).toBeVisible()
    const closing = await heightsAfterClick()
    await expect(detail).toBeHidden()

    const closed = opening[0]
    const open = closing[0]
    expect(open).toBeGreaterThan(closed)
    for (const heights of [opening, closing]) {
      const between = heights.filter((height) => height > closed + 1 && height < open - 1)
      if (reducedMotion === 'reduce') expect(between).toEqual([])
      else expect(between.length).toBeGreaterThan(0)
    }
  })
}

test('a photo that fails to load leaves its glow, not a broken-image icon', async ({ page }) => {
  await page.route(/_next\/image/, (route) => route.abort())
  await page.goto('/hobbies')
  const photo = page.getByRole('main').locator('img').first()
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth === 0))
    .toBe(true)
  await expect(photo).toHaveCSS('opacity', '0')
  await expect(photo).toHaveAccessibleName(hobbies[0].title)
  await expect(photo.locator('..')).toHaveCSS('background-image', /radial-gradient/)
})

test('a photo that failed shows once another size of it loads', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.route(/_next\/image/, (route) => route.fulfill({ status: 404 }))
  await page.goto('/hobbies')
  const photo = page.getByRole('main').locator('img').first()
  await expect(photo).toHaveCSS('opacity', '0')

  await page.unroute(/_next\/image/)
  await page.setViewportSize({ width: 700, height: 800 })
  await expect(photo).toHaveCSS('opacity', '1')
  expect(await photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
})

test('every photo that loads is visible', async ({ page }) => {
  await page.goto('/hobbies')
  const photos = page.getByRole('main').locator('img')
  await expect(photos).toHaveCount(hobbies.filter((hobby) => hobby.photo).length)
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded()
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0))
      .toBe(true)
    await expect(photo).toHaveCSS('opacity', '1')
  }
})
