import AxeBuilder from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

import { siteRoutes } from '@/lib/site-routes'

// WCAG 2.1 A + AA: the level the Definition of Done holds every surface to.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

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

// Reduced motion makes every scan deterministic: the site honours the preference (SplitText
// renders static text, globals.css stops the accordion keyframes), so axe never samples
// colour contrast off a letter that is still fading in. Waiting out the entrance animations
// instead would mean a fixed sleep, since motion drives its transforms from JS and they never
// show up in document.getAnimations().
test.use({ reducedMotion: 'reduce' })

for (const theme of THEMES) {
  for (const viewport of VIEWPORTS) {
    test.describe(`axe: ${theme} theme at ${viewport.name} width`, () => {
      test.use({ viewport: viewport.size })

      for (const route of siteRoutes()) {
        test(`${route} has no WCAG 2.1 AA violations`, async ({ page }) => {
          // Seed the theme explicitly — never rely on the app default for either side.
          await page.addInitScript((value) => window.localStorage.setItem('theme', value), theme)

          const response = await page.goto(route, { waitUntil: 'networkidle' })
          expect(response?.status()).toBe(HTTP_OK)

          const html = page.locator('html')
          if (theme === 'dark') await expect(html).toHaveClass(/\bdark\b/)
          else await expect(html).not.toHaveClass(/\bdark\b/)

          const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()

          // One line per violated rule, so a CI log names the rule, its impact and every node.
          const summary = violations.map(
            (violation) =>
              `${violation.id} [${violation.impact ?? 'unknown'}] ${violation.help} -> ${violation.nodes
                .map((node) => node.target.join(' '))
                .join(' | ')}`
          )
          expect(summary).toEqual([])
        })
      }
    })
  }
}
