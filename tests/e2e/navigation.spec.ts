import { test, expect, type Locator, type Page } from '@playwright/test'

test('home page loads with hero', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Crawford Young/)
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
})

test('text is set in Geist, not a system font', async ({ page }) => {
  await page.goto('/experience')
  await page.evaluate(() => document.fonts.ready)
  const cases = [
    ['main h1', 'GeistSans'],
    ['main .font-mono', 'GeistMono'],
  ] as const
  for (const [selector, family] of cases) {
    await expect(page.locator(selector).first()).toHaveCSS(
      'font-family',
      new RegExp(`^"?${family}`)
    )
    const loaded = await page.evaluate(
      (name) => [...document.fonts].some((f) => f.family === name && f.status === 'loaded'),
      family
    )
    expect(loaded, `${family} is loaded`).toBe(true)
  }
})

test('text stays in place when Geist arrives after the first paint', async ({ page }) => {
  const FONT_DELAY_MS = 1_500
  const MAX_SHIFT = 0.05
  await page.route('**/*.woff2', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, FONT_DELAY_MS))
    await route.continue()
  })
  await page.setViewportSize({ width: 1280, height: 900 })
  // The page whose intro pushes every card down when it wraps to one line more or less.
  await page.goto('/hobbies')
  const shift = await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((resolve) => setTimeout(resolve, 300))
    return new Promise<number>((resolve) => {
      new PerformanceObserver((list) => {
        const entries = list.getEntries() as (PerformanceEntry & { value: number })[]
        resolve(entries.reduce((sum, entry) => sum + entry.value, 0))
      }).observe({ type: 'layout-shift', buffered: true })
      setTimeout(() => resolve(0), 500)
    })
  })
  expect(shift).toBeLessThan(MAX_SHIFT)
})

test('the theme button switches the theme and keeps it after a reload', async ({ page }) => {
  await page.goto('/')
  const html = page.locator('html')
  const button = page.getByRole('button', { name: 'Toggle theme' })
  // The icon is drawn only after hydration; a press before that is lost.
  const icon = button.locator('svg')
  await expect(html).toHaveClass(/dark/)
  await expect(icon).toBeVisible()
  await button.press('Enter')
  await expect(html).toHaveClass(/light/)
  await page.reload()
  await expect(html).toHaveClass(/light/)
  await expect(icon).toBeVisible()
  await button.click()
  await expect(html).toHaveClass(/dark/)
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
    page.getByRole('heading', { name: '@crawfordyoung/ui Component Library', level: 3 })
  ).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Cybond', level: 3 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'HTML Idle Game', level: 3 })).toBeVisible()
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

test.describe('phone menu', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  const LABELS = ['Home', 'Projects', 'Writing', 'Hobbies', 'Experience', 'About']

  async function openMenu(page: Page): Promise<Locator> {
    await page.getByRole('button', { name: 'Open menu' }).click()
    const menu = page.getByRole('dialog', { name: 'Menu', exact: true })
    // Focus lands once the menu is ready for keys.
    await expect(menu.getByRole('link', { name: 'Home', exact: true })).toBeFocused()
    return menu
  }

  test('lists the same links in order and marks the current section', async ({ page }) => {
    await page.goto('/projects/cybond')
    const menu = await openMenu(page)
    const links = menu.getByRole('navigation', { name: 'Mobile' }).getByRole('link')
    await expect(links).toHaveText(LABELS)
    await expect(menu.locator('[aria-current="page"]')).toHaveText('Projects')
  })

  test('following a link closes the menu and opens the page', async ({ page }) => {
    await page.goto('/projects')
    const menu = await openMenu(page)
    await menu.getByRole('link', { name: 'Writing' }).click()
    await expect(page).toHaveURL('/writing')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  })

  test('the brand link closes the menu on the page it points at', async ({ page }) => {
    await page.goto('/')
    const menu = await openMenu(page)
    await menu.getByRole('link', { name: 'CY — Crawford Young home' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
  })

  test('opening the menu moves nothing in the top row', async ({ page }) => {
    await page.goto('/projects')
    const row = async (scope: Page | Locator, button: string): Promise<readonly number[]> => {
      const items = [
        scope.getByRole('link', { name: 'CY — Crawford Young home' }),
        scope.getByRole('button', { name: 'Toggle theme' }),
        scope.getByRole('button', { name: button }),
      ]
      const boxes = await Promise.all(items.map((item) => item.boundingBox()))
      return boxes.flatMap((box) => [box!.x + box!.width / 2, box!.y + box!.height / 2])
    }
    const closed = await row(page, 'Open menu')
    const open = await row(await openMenu(page), 'Close menu')
    open.forEach((at, index) => expect(Math.abs(at - closed[index]!)).toBeLessThanOrEqual(1))
  })

  test('Escape closes the menu and returns focus to the menu button', async ({ page }) => {
    await page.goto('/projects')
    await openMenu(page)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
  })

  test('the theme button works inside the menu', async ({ page }) => {
    await page.goto('/projects')
    const menu = await openMenu(page)
    await menu.getByRole('button', { name: 'Toggle theme' }).click()
    await expect(page.locator('html')).toHaveClass(/light/)
    await expect(menu).toBeVisible()
  })

  test('nothing animates in the menu for visitors who prefer reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/projects')
    const menu = await openMenu(page)
    const moving = await menu.evaluate((element) => element.getAnimations({ subtree: true }).length)
    expect(moving).toBe(0)
    for (const button of await menu.getByRole('button').all()) {
      await expect(button).toHaveCSS('transition-property', 'none')
    }
  })

  test('Tab reaches the close button and never the page behind the menu', async ({ page }) => {
    await page.goto('/projects')
    const menu = await openMenu(page)
    const closeButton = menu.getByRole('button', { name: 'Close menu' })
    await page.keyboard.press('Shift+Tab')
    await expect(closeButton).toBeFocused()

    // Brand, theme, close and the six links: more presses than that wraps around.
    const PRESSES = LABELS.length + 4
    const reached = new Set<string>()
    for (let i = 0; i < PRESSES; i++) {
      await page.keyboard.press('Tab')
      await expect(menu.locator(':focus')).toHaveCount(1)
      reached.add((await page.locator(':focus').getAttribute('aria-label')) ?? '')
    }
    expect(reached).toContain('Close menu')
    await expect(page.getByRole('main')).toHaveCount(0)

    await closeButton.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
  })

  test('widening past the phone layout closes the menu and unlocks scrolling', async ({ page }) => {
    await page.goto('/about')
    await openMenu(page)
    await expect(page.locator('body')).toHaveCSS('overflow', 'hidden')

    await page.setViewportSize({ width: 844, height: 390 })
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
    await expect(page.getByRole('main')).toBeVisible()

    await page.setViewportSize({ width: 390, height: 844 })
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible()
  })

  for (const from of ['a link', 'the theme button'] as const) {
    test(`the browser Back button closes the menu with focus on ${from}`, async ({ page }) => {
      await page.goto('/projects')
      await page.getByRole('link', { name: 'View Cybond' }).click()
      await expect(page).toHaveURL('/projects/cybond')
      const menu = await openMenu(page)
      if (from === 'the theme button') {
        await menu.getByRole('button', { name: 'Toggle theme' }).focus()
      }

      await page.goBack()
      await expect(page).toHaveURL('/projects')
      await expect(page.getByRole('dialog')).toHaveCount(0)
      await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden')
      await expect(page.getByRole('main')).toBeVisible()
      await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
    })
  }

  test('the Games link lands on its section, clear of the header', async ({ page }) => {
    // Reduced motion makes the jump instant, so the position below is the final one.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/projects')
    await page.getByRole('main').getByRole('link', { name: 'Games', exact: true }).click()
    await expect(page).toHaveURL('/projects#games')
    const heading = page.getByRole('region', { name: 'Games' }).getByRole('heading', { level: 2 })
    await expect(heading).toBeInViewport({ ratio: 1 })
    const header = await page.locator('header:visible').boundingBox()
    const { y } = (await heading.boundingBox())!
    expect(y).toBeGreaterThanOrEqual(header!.y + header!.height)
  })

  test('every link can be reached on a phone held sideways', async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 })
    await page.goto('/about')
    const menu = await openMenu(page)
    const close = await menu.getByRole('button', { name: 'Close menu' }).boundingBox()
    const nav = menu.getByRole('navigation', { name: 'Mobile' })
    const home = await nav.getByRole('link', { name: 'Home', exact: true }).boundingBox()
    expect(home!.y).toBeGreaterThanOrEqual(close!.y + close!.height)

    await nav.getByRole('link', { name: 'About' }).scrollIntoViewIfNeeded()
    await expect(nav.getByRole('link', { name: 'About' })).toBeInViewport({ ratio: 1 })
    await nav.getByRole('link', { name: 'Home', exact: true }).click()
    await expect(page).toHaveURL('/')
  })
})

for (const [reducedMotion, behavior] of [
  ['reduce', 'auto'],
  ['no-preference', 'smooth'],
] as const) {
  test(`links within a page scroll ${behavior} with reduced motion set to ${reducedMotion}`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/projects')
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', behavior)
  })
}

// Links that stand on their own line, not inside a sentence: WCAG 2.2 asks 24px of height, and a
// finger gets 44px.
const STANDALONE_LINKS = [
  ['/contact', 'hello@crawfordyoung.dev'],
  ['/contact', 'GitHub'],
  ['/contact', 'LinkedIn'],
  ['/writing/you-cant-halfway-jump', 'Hear the CarsickYak cover of this one'],
] as const

for (const { width, touch, minHeight } of [
  { width: 390, touch: true, minHeight: 44 },
  { width: 390, touch: false, minHeight: 24 },
  { width: 1280, touch: false, minHeight: 24 },
]) {
  test.describe(`@${width} ${touch ? 'touch' : 'mouse'}`, () => {
    test.use({ viewport: { width, height: 844 }, hasTouch: touch, isMobile: touch })

    for (const [path, name] of STANDALONE_LINKS) {
      test(`${path}: "${name}" is at least ${minHeight}px tall to press`, async ({ page }) => {
        await page.goto(path)
        await page.evaluate(() => document.fonts.ready)
        const link = page.locator('main').getByRole('link', { name, exact: true })
        // Mid-screen, clear of the dev server's corner badge.
        await link.evaluate((element) =>
          element.scrollIntoView({ block: 'center', behavior: 'instant' })
        )
        const box = await link.boundingBox()
        expect(box?.height).toBeGreaterThanOrEqual(minHeight)
        // Nothing may sit over the top or bottom edge of that box and take the press.
        const covered = await link.evaluate((element) => {
          const { x, top, bottom } = element.getBoundingClientRect()
          return [top + 1, bottom - 1].filter(
            (y) => document.elementFromPoint(x + 2, y) !== element
          )
        })
        expect(covered).toEqual([])
      })
    }
  })
}
