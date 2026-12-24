import type { JSX } from 'react'
import Image from 'next/image'
import { ExternalLink, Package } from 'lucide-react'
import { GithubIcon } from '@/components/icons/brand-icons'
import { Badge, Button } from '@/lib/ui'
import { cn } from '@/lib/utils'
import type { Project } from '@/types'

export function FlagshipSection({
  project,
  reverse = false,
}: {
  project: Project
  reverse?: boolean
}): JSX.Element {
  return (
    <section
      className={cn(
        'flex flex-col md:flex-row items-center gap-8 md:gap-12',
        reverse && 'md:flex-row-reverse'
      )}
    >
      {project.screenshot && (
        <div className="w-full md:w-1/2 shrink-0 rounded-xl border border-border bg-surface p-1.5 shadow-lg overflow-hidden">
          <Image
            src={project.screenshot.src}
            alt={project.screenshot.alt}
            width={project.screenshot.width}
            height={project.screenshot.height}
            // The 1px-bordered + p-1.5 (12px) bezel's inner width: md:w-1/2 of the max-w-5xl px-page
            // column is 474px once full width (1024px+), half the viewport minus px-page, border, and
            // bezel padding below that, and the viewport minus px-page, border, and bezel padding on
            // phones. calc() rather than a bare 100vw: next/image's /(^|\s)(1?\d?\d)vw/ match on a
            // bare 100vw drops every candidate under 640w, and doesn't match vw after `(` (a Next
            // quirk an upgrade could change). tests/e2e/image-sizes.spec.ts checks the chosen
            // candidate against Next's full candidate list, so a changed quirk or a stale slot fails
            // there.
            sizes="(min-width: 1024px) 474px, (min-width: 768px) calc(50vw - 38px), calc(100vw - 62px)"
            className="w-full h-auto rounded-lg"
          />
        </div>
      )}

      <div className="w-full md:w-auto flex-1 min-w-0">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">{project.title}</h2>
        <p className="text-muted-foreground leading-relaxed mb-4">{project.pitch}</p>
        <div className="flex flex-wrap gap-1.5 mb-6">
          {project.tech.map((t) => (
            <Badge
              key={t}
              variant="secondary"
              className="max-w-full whitespace-normal text-xs wrap-anywhere"
            >
              {t}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {project.url && (
            <Button asChild className="h-auto min-h-11 whitespace-normal">
              <a href={project.url} target="_blank" rel="noreferrer">
                {project.ctaLabel ?? 'Try it live'} <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
          {project.repo && (
            <Button asChild variant="ghost" className="h-auto min-h-11 whitespace-normal">
              <a href={project.repo} target="_blank" rel="noreferrer">
                <GithubIcon className="h-4 w-4" /> View on GitHub
              </a>
            </Button>
          )}
          {project.npm && (
            <Button asChild variant="ghost" className="h-auto min-h-11 whitespace-normal">
              <a href={project.npm} target="_blank" rel="noreferrer">
                <Package className="h-4 w-4" /> Open npm
              </a>
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
