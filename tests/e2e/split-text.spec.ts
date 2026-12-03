import { test, expect } from '@playwright/test'

const HEADLINE = 'I build AI products and developer tools.'

test.use({ reducedMotion: 'no-preference' })

test('selecting the animated hero headline copies the phrase exactly once', async ({ page }) => {
  await page.goto('/')
  const h1 = page.getByRole('heading', { level: 1 })
  await expect(h1).toBeVisible()

  const selected = await h1.evaluate((el) => {
    const selection = window.getSelection()
    selection?.selectAllChildren(el)
    return selection?.toString() ?? ''
  })

  expect(selected.replace(/\u00a0/g, ' ').trim()).toBe(HEADLINE)
})

test('the sr-only copy is anchored by a positioned wrapper so it cannot escape the hero', async ({
  page,
}) => {
  await page.goto('/')
  const wrapper = page.getByRole('heading', { level: 1 }).locator('> span')
  await expect(wrapper).toHaveCSS('position', 'relative')
})
