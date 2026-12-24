import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PillNav } from '@/components/layout/nav'

let mockPathname = '/'
const setTheme = vi.fn()

// The library's menu only opens below Tailwind's `md`; happy-dom starts at 1024px.
const PHONE_VIEWPORT = { width: 390, height: 844 }
const LABELS = ['Home', 'Projects', 'Writing', 'Hobbies', 'Experience', 'About']

vi.mock('next/navigation', () => ({ usePathname: () => mockPathname }))
vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: 'dark', setTheme }),
}))

beforeEach(() => {
  mockPathname = '/'
  setTheme.mockClear()
  ;(
    window as unknown as { happyDOM: { setViewport(size: typeof PHONE_VIEWPORT): void } }
  ).happyDOM.setViewport(PHONE_VIEWPORT)
})

async function openMenu(): Promise<ReturnType<typeof userEvent.setup>> {
  const user = userEvent.setup()
  await user.click(screen.getByRole('button', { name: 'Open menu' }))
  return user
}

const menuLinks = (): HTMLElement[] =>
  within(screen.getByRole('navigation', { name: 'Mobile' })).getAllByRole('link')

describe('PillNav', () => {
  it('renders the 6 nav links with correct hrefs, About last', () => {
    render(<PillNav />)
    const homeLinks = screen.getAllByRole('link', { name: 'Home' })
    expect(homeLinks[0]).toHaveAttribute('href', '/')
    const projectsLinks = screen.getAllByRole('link', { name: 'Projects' })
    expect(projectsLinks[0]).toHaveAttribute('href', '/projects')
    const writingLinks = screen.getAllByRole('link', { name: 'Writing' })
    expect(writingLinks[0]).toHaveAttribute('href', '/writing')
    const hobbiesLinks = screen.getAllByRole('link', { name: 'Hobbies' })
    expect(hobbiesLinks[0]).toHaveAttribute('href', '/hobbies')
    const experienceLinks = screen.getAllByRole('link', { name: 'Experience' })
    expect(experienceLinks[0]).toHaveAttribute('href', '/experience')
    const aboutLinks = screen.getAllByRole('link', { name: 'About' })
    expect(aboutLinks[0]).toHaveAttribute('href', '/about')
    const desktopNav = screen.getByRole('navigation', { name: 'Main' })
    const desktopLabels = Array.from(desktopNav.querySelectorAll('a')).map((a) => a.textContent)
    expect(desktopLabels).toEqual(['Home', 'Projects', 'Writing', 'Hobbies', 'Experience', 'About'])
    expect(screen.queryByRole('link', { name: 'Contact' })).not.toBeInTheDocument()
  })

  it('renders CY home links and theme toggles outside the Main nav', () => {
    render(<PillNav />)
    const cyLinks = screen.getAllByRole('link', { name: 'CY — Crawford Young home' })
    expect(cyLinks).toHaveLength(2)
    for (const link of cyLinks) {
      expect(link).toHaveAttribute('href', '/')
    }
    expect(screen.getAllByRole('button', { name: 'Toggle theme' })).toHaveLength(2)
  })

  it('opens a dialog with the same links in the same order and a locked page', async () => {
    render(<PillNav />)
    const trigger = screen.getByRole('button', { name: 'Open menu' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await openMenu()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('dialog', { name: 'Menu' })).toBeInTheDocument()
    expect(menuLinks().map((a) => a.textContent)).toEqual(LABELS)
    expect(menuLinks().map((a) => a.getAttribute('href'))).toEqual([
      '/',
      '/projects',
      '/writing',
      '/hobbies',
      '/experience',
      '/about',
    ])
    expect(document.body).toHaveAttribute('data-scroll-locked')
  })

  it('marks the current section and focuses the first link on open', async () => {
    mockPathname = '/projects/cybond'
    render(<PillNav />)
    await openMenu()

    const links = menuLinks()
    expect(links[0]).toHaveFocus()
    expect(links.map((a) => a.getAttribute('aria-current'))).toEqual([
      null,
      'page',
      null,
      null,
      null,
      null,
    ])
  })

  it('hides the covered page from assistive technology only while open', async () => {
    render(
      <>
        <PillNav />
        <main />
      </>
    )
    const main = document.querySelector('main')
    const user = await openMenu()
    expect(main?.closest('[aria-hidden="true"]')).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(main?.closest('[aria-hidden="true"]')).toBeNull()
    expect(document.body).not.toHaveAttribute('data-scroll-locked')
  })

  it('keeps the theme button in reach inside the menu', async () => {
    render(<PillNav />)
    const user = await openMenu()
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Toggle theme' })
    )
    expect(setTheme).toHaveBeenCalledWith('light')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it.each(['Writing', 'CY — Crawford Young home'])(
    'closes the menu when its %s link is followed',
    async (name) => {
      render(<PillNav />)
      const user = await openMenu()
      await user.click(within(screen.getByRole('dialog')).getByRole('link', { name }))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    }
  )

  it('Escape closes the menu and returns focus to the menu button', async () => {
    render(<PillNav />)
    const user = await openMenu()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus())
  })
})
