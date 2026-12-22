import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PillNav } from '@/components/layout/nav'

let mockPathname = '/'

vi.mock('next/navigation', () => ({ usePathname: () => mockPathname }))
vi.mock('next-themes', () => ({
  useTheme: () => ({ resolvedTheme: 'dark', setTheme: vi.fn() }),
}))

beforeEach(() => {
  mockPathname = '/'
  document.body.style.overflow = ''
})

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
    expect(screen.getAllByRole('button', { name: 'Toggle color theme' })).toHaveLength(2)
  })

  it('hamburger button opens and closes the mobile overlay with ARIA state and scroll lock', async () => {
    const user = userEvent.setup()
    render(<PillNav />)
    const openBtn = screen.getByRole('button', { name: 'Open menu' })
    expect(openBtn).toHaveAttribute('aria-expanded', 'false')
    expect(openBtn).toHaveAttribute('aria-controls', 'mobile-nav')

    await user.click(openBtn)
    const closeBtn = screen.getByRole('button', { name: 'Close menu' })
    expect(closeBtn).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('navigation', { name: 'Mobile' })).toHaveAttribute('id', 'mobile-nav')
    expect(document.body.style.overflow).toBe('hidden')

    await user.click(closeBtn)
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
    expect(document.body.style.overflow).toBe('')
  })

  it('marks the active mobile route and focuses the first link on open', async () => {
    mockPathname = '/projects'
    const user = userEvent.setup()
    render(<PillNav />)
    await user.click(screen.getByRole('button', { name: 'Open menu' }))

    const mobileNav = screen.getByRole('navigation', { name: 'Mobile' })
    const links = Array.from(mobileNav.querySelectorAll('a'))
    expect(links[0]).toHaveFocus()
    expect(links[1]).toHaveAttribute('aria-current', 'page')
    expect(links[1]).toHaveClass('text-accent')
  })

  it('makes the covered page inert only while the menu is open', async () => {
    const user = userEvent.setup()
    render(
      <>
        <PillNav />
        <main />
        <footer />
      </>
    )
    const covered = [document.querySelector('main'), document.querySelector('footer')]
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    covered.forEach((element) => expect(element).toHaveProperty('inert', true))

    await user.click(screen.getByRole('button', { name: 'Close menu' }))
    covered.forEach((element) => expect(element).toHaveProperty('inert', false))
  })

  it('closes the menu when its CY home link is followed', async () => {
    const user = userEvent.setup()
    render(<PillNav />)
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    const homeLinks = screen.getAllByRole('link', { name: 'CY — Crawford Young home' })
    await user.click(homeLinks[1])
    expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument()
  })

  it('Escape key closes the mobile overlay and returns focus to menu button', async () => {
    const user = userEvent.setup()
    render(<PillNav />)
    const menuBtn = screen.getByRole('button', { name: 'Open menu' })
    await user.click(menuBtn)
    expect(screen.getByRole('button', { name: 'Close menu' })).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })
})
