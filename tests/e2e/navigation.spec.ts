import { test, expect } from '@playwright/test'

test('home page loads with hero', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Crawford Young/)
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
})

// globals.css sets `scroll-behavior: smooth` on <html>; the attribute tells Next 16 to switch it
// off during route transitions so a new page doesn't smooth-scroll from the old scroll position.
test('html opts into smooth-scroll handling on route transitions', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-scroll-behavior', 'smooth')
})

test('projects page lists all projects', async ({ page }) => {
  await page.goto('/projects')
  await expect(page.getByRole('heading', { name: 'Projects', level: 1 })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: '@crawfordyoung/ui Component Library', level: 2 })
  ).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Cybond', level: 2 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'HTML Idle Game', level: 2 })).toBeVisible()
})

test('component library card shows live and npm links', async ({ page }) => {
  await page.goto('/projects')
  const card = page.locator('text=@crawfordyoung/ui Component Library').locator('../..')
  await expect(card.getByRole('link', { name: /live/i })).toHaveAttribute(
    'href',
    'https://ui.crawfordyoung.dev'
  )
  await expect(card.getByRole('link', { name: /npm/i })).toHaveAttribute(
    'href',
    'https://www.npmjs.com/package/@crawfordyoung/ui'
  )
})

test('component library detail page shows npm button', async ({ page }) => {
  await page.goto('/projects/component-library')
  await expect(page.getByRole('link', { name: /npm/i })).toHaveAttribute(
    'href',
    'https://www.npmjs.com/package/@crawfordyoung/ui'
  )
})

test('cybond card shows live link', async ({ page }) => {
  await page.goto('/projects')
  const card = page.locator('text=Cybond').locator('../..')
  await expect(card.getByRole('link', { name: /live/i })).toHaveAttribute(
    'href',
    'https://cybond.crawfordyoung.dev'
  )
})

test("cy's music card shows live link", async ({ page }) => {
  await page.goto('/projects')
  const card = page.locator("text=Cy's Music").locator('../..')
  await expect(card.getByRole('link', { name: /live/i })).toHaveAttribute(
    'href',
    'https://music.crawfordyoung.dev'
  )
})

test('nav links navigate correctly', async ({ page }) => {
  await page.goto('/')
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: /projects/i })
    .click()
  await expect(page).toHaveURL('/projects')
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: /experience/i })
    .click()
  await expect(page).toHaveURL('/experience')
})

test('project detail back link returns to projects', async ({ page }) => {
  await page.goto('/projects/cybond')
  await page.getByRole('link', { name: /back to projects/i }).click()
  await expect(page).toHaveURL('/projects')
})
