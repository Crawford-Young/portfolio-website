import { test, expect } from '@playwright/test'

const HUB_INTRO_PHRASES: ReadonlyArray<readonly [string, string]> = [
  ['/projects', 'Most of the write-ups have a section on what broke'],
  ['/writing', 'in the opposite order from how they read'],
  ['/hobbies', 'finds its way back to it sooner or later'],
]

for (const [route, phrase] of HUB_INTRO_PHRASES) {
  test(`${route} renders its editorial intro`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByText(phrase)).toBeVisible()
  })
}
