import type { Metadata } from 'next'
import Link from 'next/link'
import { Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/icons/brand-icons'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata: Metadata = pageMetadata({
  title: 'Contact',
  description:
    'Get in touch with Crawford Young, an associate software engineer at Aderant in Atlanta, about his projects, his writing, or anything on the about page.',
  path: '/contact',
  type: 'website',
})

const CONTACT_EMAIL = 'hello@crawfordyoung.dev'

const LINKS = [
  {
    id: 'email',
    href: `mailto:${CONTACT_EMAIL}`,
    icon: Mail,
    label: CONTACT_EMAIL,
    note: 'Best for anything substantive.',
    external: false,
  },
  {
    id: 'github',
    href: 'https://github.com/Crawford-Young',
    icon: GithubIcon,
    label: 'GitHub',
    note: 'Source for most of what is listed under Projects.',
    external: true,
  },
  {
    id: 'linkedin',
    href: 'https://www.linkedin.com/in/crawford-young/',
    icon: LinkedinIcon,
    label: 'LinkedIn',
    note: 'Work history and the occasional post.',
    external: true,
  },
] as const

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-page py-16">
      <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-3">
        Get in touch
      </p>
      <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.03em] mb-3">Contact</h1>
      <div className="space-y-4 text-muted-foreground leading-relaxed mb-14">
        <p>
          I&apos;m a software engineer in Atlanta, building AI-powered features for legal practice
          software at Aderant. The rest of this site is what I build and write outside that job.
        </p>
        <p>
          If something I shipped is broken, an email with what you saw and the page you saw it on is
          the most useful report. I&apos;m also glad to hear from you about the writing, about
          running weekly build challenges like the ones I ran for Auburn&apos;s Web Development
          Club, or about anything on the about page. Questions about a project, a bug, or work:
          email is the surest way to reach me.
        </p>
      </div>

      <ul className="space-y-6">
        {LINKS.map((link) => (
          <li key={link.id} className="flex items-start gap-4">
            <link.icon className="h-4 w-4 mt-1 text-accent shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              {/* Padding on an inline link makes it taller to press without moving anything. */}
              <Link
                href={link.href}
                {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                className="relative py-0.5 pointer-coarse:py-3 font-medium text-foreground underline underline-offset-4 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </Link>
              <p className="text-sm text-muted-foreground mt-1">{link.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
