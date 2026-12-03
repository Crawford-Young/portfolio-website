import { test, expect } from '@playwright/test'

const HUB_INTRO_PHRASES: ReadonlyArray<readonly [string, string]> = [
  ['/projects', 'Every write-up has the same four parts'],
  ['/writing', 'in the opposite order from how they read'],
  ['/hobbies', 'They also keep turning into things I build'],
]

for (const [route, phrase] of HUB_INTRO_PHRASES) {
  test(`${route} renders its editorial intro`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByText(phrase)).toBeVisible()
  })
}
