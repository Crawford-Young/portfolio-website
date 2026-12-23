import { test, expect, type Locator, type Page } from '@playwright/test'

import { education, workExperience } from '@/data/experience'

const VIEWPORT_HEIGHT = 900
const PHONE_WIDTH = 390
// Just under Tailwind's `sm` (640px): wide enough for role and date to share a row.
const LARGE_PHONE_WIDTH = 639
const SM_WIDTH = 640
const DESKTOP_WIDTH = 1280
const TOLERANCE_PX = 1

interface Box {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

async function boxOf(locator: Locator): Promise<Box> {
  const box = await locator.boundingBox()
  if (!box) throw new Error('element has no box')
  return box
}

interface ItemBoxes {
  readonly role: Box
  readonly badge: Box
  readonly date: Box
}

async function itemBoxes(page: Page): Promise<ItemBoxes[]> {
  await page.goto('/experience')
  return Promise.all(
    workExperience.map(async ({ role, period }) => {
      const date = page.getByText(period, { exact: true })
      return {
        role: await boxOf(page.getByText(role, { exact: true })),
        badge: await boxOf(date.locator('xpath=preceding-sibling::*')),
        date: await boxOf(date),
      }
    })
  )
}

const centreY = (box: Box): number => box.y + box.height / 2
const right = (box: Box): number => box.x + box.width

function expectClose(actual: number, expected: number): void {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(TOLERANCE_PX)
}

for (const width of [PHONE_WIDTH, LARGE_PHONE_WIDTH]) {
  test.describe(`experience at ${width}px`, () => {
    test.use({ viewport: { width, height: VIEWPORT_HEIGHT } })

    test('job type and date share one left-aligned line under the role', async ({ page }) => {
      for (const { role, badge, date } of await itemBoxes(page)) {
        expect(badge.y).toBeGreaterThanOrEqual(role.y + role.height)
        expectClose(badge.x, role.x)
        expectClose(centreY(date), centreY(badge))
        expect(date.x).toBeGreaterThan(right(badge))
      }
    })
  })
}

for (const width of [SM_WIDTH, DESKTOP_WIDTH]) {
  test.describe(`experience at ${width}px`, () => {
    test.use({ viewport: { width, height: VIEWPORT_HEIGHT } })

    test('job type sits above the date, right-aligned beside the role', async ({ page }) => {
      for (const { role, badge, date } of await itemBoxes(page)) {
        expect(badge.x).toBeGreaterThan(right(role))
        expect(date.y).toBeGreaterThanOrEqual(badge.y + badge.height)
        expectClose(right(date), right(badge))
      }
    })
  })
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: PHONE_WIDTH, height: 844 } })

  test('school dates sit under the degree, as work dates sit under the role', async ({ page }) => {
    await page.goto('/experience')
    const { period, degree } = education[0]
    const date = await page.getByText(period, { exact: true }).boundingBox()
    const above = await page.getByText(degree, { exact: true }).boundingBox()
    expect(date!.y).toBeGreaterThanOrEqual(above!.y + above!.height)
    expect(date!.x).toBe(above!.x)
  })
})
