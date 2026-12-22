import { expect, test } from '@playwright/test'

test('every hobby detail opens from the keyboard', async ({ page }) => {
  await page.goto('/hobbies')
  const triggers = page.getByRole('main').locator('button[aria-expanded]')
  await expect(triggers.first()).toBeVisible()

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
})
