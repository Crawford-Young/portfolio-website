import AxeBuilder from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'

import { siteRoutes } from '@/lib/site-routes'

// WCAG 2.1 A + AA: the level the Definition of Done holds every surface to.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] as const

const THEMES = ['dark', 'light'] as const

const DESKTOP_WIDTH = 1280
const DESKTOP_HEIGHT = 900
const PHONE_WIDTH = 390
const PHONE_HEIGHT = 844

interface Viewport {
  readonly name: string
  readonly size: { readonly width: number; readonly height: number }
}

const VIEWPORTS: readonly Viewport[] = [
  { name: 'desktop', size: { width: DESKTOP_WIDTH, height: DESKTOP_HEIGHT } },
  { name: 'phone', size: { width: PHONE_WIDTH, height: PHONE_HEIGHT } },
]

const HTTP_OK = 200

type Theme = (typeof THEMES)[number]

// next-themes puts the active theme's name on <html>; assert the exact class for either side.
async function expectTheme(page: Page, theme: Theme): Promise<void> {
  const html = page.locator('html')
  await expect(html).toHaveClass(new RegExp(`\\b${theme}\\b`))
  if (theme === 'light') await expect(html).not.toHaveClass(/\bdark\b/)
}

async function violationSummary(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags([...WCAG_TAGS]).analyze()
  // One line per violated rule, so a CI log names the rule, its impact and every node.
  return violations.map(
    (violation) =>
      `${violation.id} [${violation.impact ?? 'unknown'}] ${violation.help} -> ${violation.nodes
        .map((node) => node.target.join(' '))
        .join(' | ')}`
  )
}

// Reduced motion makes every scan deterministic: the site honours the preference (globals.css
// turns off the headline and disclosure animations), so axe never samples
// colour contrast off a letter that is still fading in. Waiting out the entrance animations
// instead is covered once, for the home page, by the motion-on scan at the bottom of this file.
test.use({ reducedMotion: 'reduce' })

for (const theme of THEMES) {
  for (const viewport of VIEWPORTS) {
    test.describe(`axe: ${theme} theme at ${viewport.name} width`, () => {
      test.use({ viewport: viewport.size })

      for (const route of siteRoutes()) {
        test(`${route} has no WCAG 2.1 AA violations`, async ({ page }) => {
          // Seed the theme explicitly — never rely on the app default for either side.
          await page.addInitScript((value) => window.localStorage.setItem('theme', value), theme)

          const response = await page.goto(route)
          expect(response?.status()).toBe(HTTP_OK)
          await expect(page.getByRole('main')).toBeVisible()

          await expectTheme(page, theme)

          const summary = await violationSummary(page)
          expect(summary).toEqual([])
        })
      }
    })
  }
}

// The menu exists only once opened, so the route sweep above never sees it.
test.describe('axe: phone menu open', () => {
  test.use({ viewport: VIEWPORTS[1].size })

  for (const theme of THEMES) {
    test(`the open menu has no WCAG 2.1 AA violations in ${theme} theme`, async ({ page }) => {
      await page.addInitScript((value) => window.localStorage.setItem('theme', value), theme)
      await page.goto('/projects')
      await expectTheme(page, theme)

      await page.getByRole('button', { name: 'Open menu' }).click()
      await expect(
        page.getByRole('dialog').getByRole('link', { name: 'Home', exact: true })
      ).toBeFocused()

      expect(await violationSummary(page)).toEqual([])
    })
  }
})

// The one scan with motion on: the home hero's SplitText entrance is the only animation that
// can sit under axe's contrast sampling. Settling is awaited (the last letter's opacity), never
// slept.
test.describe('axe: home with motion enabled', () => {
  test.use({ reducedMotion: 'no-preference', viewport: VIEWPORTS[0].size })

  for (const theme of THEMES) {
    test(`/ has no WCAG 2.1 AA violations in ${theme} theme after the entrance settles`, async ({
      page,
    }) => {
      await page.addInitScript((value) => window.localStorage.setItem('theme', value), theme)
      await page.addInitScript(() => {
        document.addEventListener('animationstart', (event) => {
          if (event.animationName === 'split-letter') {
            document.documentElement.setAttribute('data-test-headline-animated', '')
          }
        })
      })

      const response = await page.goto('/')
      expect(response?.status()).toBe(HTTP_OK)
      await expect(page.getByRole('main')).toBeVisible()
      await expectTheme(page, theme)

      // Confirm this really is the animated path. The computed animation-name would survive the
      // @keyframes being deleted; the browser only fires animationstart when they exist.
      await expect(page.locator('html')).toHaveAttribute('data-test-headline-animated', '')
      // The last letter enters last; once it is opaque the whole stagger has played out. (A
      // document.getAnimations() wait would be vacuous right after load, and the aurora backdrop
      // loops forever by design.)
      await expect(page.locator('h1 .split-letter').last()).toHaveCSS('opacity', '1')

      expect(await violationSummary(page)).toEqual([])
    })
  }
})

test('the headline stands still for visitors who prefer reduced motion', async ({ page }) => {
  await page.goto('/')
  const letters = page.locator('h1 .split-letter')
  await expect(letters.first()).toHaveCSS('animation-name', 'none')
  await expect(letters.last()).toHaveCSS('opacity', '1')
})
