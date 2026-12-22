import { expect, test } from '@playwright/test'

import { hobbies } from '@/data/hobbies'

// Details with a link render as links; the rest are accordion items.
const EXPANDABLE = hobbies.flatMap((hobby) => hobby.details).filter((detail) => !detail.href)

test('every hobby detail opens from the keyboard', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto('/hobbies')
  const triggers = page.getByRole('main').locator('button[aria-expanded]')
  await expect(triggers).toHaveCount(EXPANDABLE.length)

  for (const trigger of await triggers.all()) {
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    // Each section hydrates on its own schedule, so press until its handler is attached.
    await expect(async () => {
      if ((await trigger.getAttribute('aria-expanded')) === 'false') await trigger.press('Enter')
      await expect(trigger).toHaveAttribute('aria-expanded', 'true', { timeout: 500 })
    }).toPass()
    const panelId = await trigger.getAttribute('aria-controls')
    await expect(page.locator(`[id="${panelId}"]`)).toHaveText(/\S/)
  }

  // A server/client mismatch is thrown as a page error.
  expect(errors).toEqual([])
})

test.describe('without javascript', () => {
  test.use({ javaScriptEnabled: false })

  test('every hobby section is visible', async ({ page }) => {
    await page.goto('/hobbies')
    for (const hobby of hobbies) {
      await expect(page.getByRole('heading', { level: 2, name: hobby.title })).toBeVisible()
      await expect(page.getByText(hobby.description)).toBeVisible()
    }
  })
})
