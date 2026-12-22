import { expect, test } from '@playwright/test'

import { hobbies } from '@/data/hobbies'

// Details with a link render as links; the rest are disclosures.
const LISTS = hobbies.map((hobby) => ({
  title: hobby.title,
  items: hobby.details.filter((detail) => !detail.href),
}))

for (const javaScriptEnabled of [true, false]) {
  test.describe(`javascript ${javaScriptEnabled ? 'on' : 'off'}`, () => {
    test.use({ javaScriptEnabled })

    test('every hobby detail opens from the keyboard and closes its siblings', async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto('/hobbies')

      const lists = page.getByRole('main').locator('details')
      await expect(lists).toHaveCount(LISTS.flatMap((list) => list.items).length)

      for (const hobby of hobbies) {
        await expect(page.getByRole('heading', { level: 2, name: hobby.title })).toBeVisible()
        await expect(page.getByText(hobby.description)).toBeVisible()
      }

      for (const { items } of LISTS) {
        for (const [index, item] of items.entries()) {
          const summary = page.locator('summary').filter({ hasText: item.label })
          await expect(page.getByText(item.detail ?? '', { exact: true })).toBeHidden()
          await summary.press('Enter')
          await expect(page.getByText(item.detail ?? '', { exact: true })).toBeVisible()
          if (index > 0) {
            await expect(
              page.getByText(items[index - 1].detail ?? '', { exact: true })
            ).toBeHidden()
          }
        }
      }

      expect(errors).toEqual([])
    })
  })
}
