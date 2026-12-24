'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useId, useRef } from 'react'
import {
  MobileNav,
  MobileNavClose,
  MobileNavContent,
  MobileNavItem,
  MobileNavTrigger,
} from '@/lib/ui'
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

export function PillNav() {
  const pathname = usePathname()
  const menuNameId = useId()
  const firstLinkRef = useRef<HTMLAnchorElement>(null)

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  // The library's menu would start on its close button; this one starts on the first link.
  const focusFirstLink = (event: Event) => {
    event.preventDefault()
    firstLinkRef.current?.focus()
  }

  return (
    <>
      {/* Desktop */}
      <header className="print:hidden fixed top-0 inset-x-0 z-50 hidden md:flex h-16 items-center justify-between px-6 bg-background/80 backdrop-blur-md border-b border-border/60">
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

      {/* Mobile top bar. `px-4` and the brand's centring match the menu's own top row. */}
      <header className="print:hidden fixed top-0 inset-x-0 z-50 flex md:hidden h-16 items-center justify-between px-4 bg-background/80 backdrop-blur-md border-b border-border/60">
        <Link
          href="/"
          aria-label="CY — Crawford Young home"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-sm font-bold tracking-tight text-foreground hover:text-accent transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          CY
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <MobileNav>
            <MobileNavTrigger className="motion-reduce:transition-none" />
            <MobileNavContent
              navLabel="Mobile"
              // The library's buttons fade their colours under reduced motion too.
              className="motion-reduce:[&_button]:transition-none"
              onOpenAutoFocus={focusFirstLink}
              actions={<ThemeToggle />}
              // The library names the menu after its title, which here is the link home.
              aria-labelledby={menuNameId}
              title={
                <>
                  <span id={menuNameId} hidden>
                    Menu
                  </span>
                  {/* Flex, so that very large text narrows the link instead of covering the buttons. */}
                  <span className="flex">
                    <MobileNavClose asChild>
                      <Link
                        href="/"
                        aria-label="CY — Crawford Young home"
                        className="mx-0! w-11 min-w-0! text-center text-sm font-bold tracking-tight text-foreground"
                      >
                        CY
                      </Link>
                    </MobileNavClose>
                  </span>
                </>
              }
            >
              {NAV_LINKS.map(({ href, label }, index) => (
                <MobileNavItem key={href} asChild isActive={isActive(href)}>
                  <Link href={href} ref={index === 0 ? firstLinkRef : undefined}>
                    {label}
                  </Link>
                </MobileNavItem>
              ))}
            </MobileNavContent>
          </MobileNav>
        </div>
      </header>
    </>
  )
}
