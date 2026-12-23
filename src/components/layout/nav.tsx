'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ThemeToggle } from './theme-toggle'

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Writing' },
  { href: '/hobbies', label: 'Hobbies' },
  { href: '/experience', label: 'Experience' },
  { href: '/about', label: 'About' },
]

// Tailwind's `md`, where the desktop header replaces the mobile one.
const DESKTOP_QUERY = '(min-width: 48rem)'

export function PillNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const firstLinkRef = useRef<HTMLAnchorElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)

  // While the menu is open the page behind it is inert, so Tab moves through the top bar (close
  // button included) and the menu links only, and screen readers skip the covered content.
  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    const covered = document.querySelectorAll<HTMLElement>('main, footer')
    const desktop = window.matchMedia(DESKTOP_QUERY)
    document.body.style.overflow = 'hidden'
    covered.forEach((element) => {
      element.inert = true
    })
    firstLinkRef.current?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      menuButtonRef.current?.focus()
    }
    // The menu and its button are hidden from `md` up, so a rotated phone couldn't close it.
    const onBreakpoint = (e: MediaQueryListEvent) => {
      if (e.matches) setOpen(false)
    }
    // Back and Forward (Android's back gesture too) change the page without a click in here.
    // Focus on a menu link would go with the menu, so it moves to the button as with Escape.
    const onHistory = () => {
      setOpen(false)
      if (document.activeElement?.closest('#mobile-nav')) menuButtonRef.current?.focus()
    }

    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onBreakpoint)
    window.addEventListener('popstate', onHistory)
    return () => {
      document.body.style.overflow = previousOverflow
      covered.forEach((element) => {
        element.inert = false
      })
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onBreakpoint)
      window.removeEventListener('popstate', onHistory)
    }
  }, [open])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <>
      {/* Desktop */}
      <header className="fixed top-0 inset-x-0 z-50 hidden md:flex h-16 items-center justify-between px-6 bg-background/80 backdrop-blur-md border-b border-border/60">
        <Link
          href="/"
          aria-label="CY — Crawford Young home"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-sm font-bold tracking-tight text-foreground hover:text-accent transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          CY
        </Link>
        <nav
          aria-label="Main"
          className="flex items-center gap-0.5 rounded-full bg-surface border border-border px-2 py-1.5 shadow-lg"
        >
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              className={cn(
                'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive(href)
                  ? 'bg-foreground text-background'
                  : 'text-muted-foreground hover:text-foreground hover:bg-surface-raised'
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        <ThemeToggle />
      </header>

      {/* Mobile top bar */}
      <header className="fixed top-0 inset-x-0 z-50 flex md:hidden h-16 items-center justify-between px-6 bg-background/80 backdrop-blur-md border-b border-border/60">
        <Link
          href="/"
          aria-label="CY — Crawford Young home"
          onClick={() => setOpen(false)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-sm font-bold tracking-tight text-foreground hover:text-accent transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          CY
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-surface-raised transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile overlay */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="fixed inset-0 z-40 md:hidden bg-background/95 backdrop-blur-md flex flex-col items-center justify-center-safe gap-6 overflow-y-auto py-16"
        >
          {NAV_LINKS.map(({ href, label }, index) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
              ref={index === 0 ? firstLinkRef : undefined}
              className={cn(
                'inline-flex min-h-11 items-center px-4 rounded-lg text-3xl font-bold tracking-tight transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isActive(href) ? 'text-accent' : 'text-foreground hover:text-accent'
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </>
  )
}
