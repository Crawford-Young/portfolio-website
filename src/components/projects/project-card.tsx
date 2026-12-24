import Link from 'next/link'
import {
  Card,
  CardContent,
  Badge,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/lib/ui'
import { GlowCard } from '@/components/effects/glow-card'
import { ArrowUpRight, ExternalLink, Package } from 'lucide-react'
import { GithubIcon } from '@/components/icons/brand-icons'
import type { Project } from '@/types'

export function ProjectCard({
  project,
  featured = false,
}: {
  project: Project
  featured?: boolean
}) {
  return (
    <GlowCard className="h-full">
      <Card className="h-full transition-colors motion-reduce:transition-none group">
        <CardContent className="p-[min(1.5rem,10vw)] flex flex-col gap-4 h-full">
          <div className="flex flex-wrap items-start justify-between gap-x-4">
            <h3 className="font-semibold text-foreground tracking-tight text-base leading-snug min-w-0 flex-1 basis-32">
              {project.title}
            </h3>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={`/projects/${project.slug}`}
                    aria-label={`View ${project.title}`}
                    className="ml-auto shrink-0 -mr-2 -mt-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground group-hover:text-accent transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent className="max-w-[min(20rem,calc(100vw-2rem))]">
                  View {project.title}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed flex-1">
            {featured && project.pitch ? project.pitch : project.description}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {project.inProgress && (
              <Badge variant="outline" className="text-xs">
                In progress
              </Badge>
            )}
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
          <div className="flex flex-wrap gap-2">
            {project.repo && (
              <a
                href={project.repo}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 px-2 -ml-2 rounded-md text-xs text-muted-foreground hover:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <GithubIcon className="h-4 w-4" /> View source
              </a>
            )}
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 px-2 rounded-md text-xs text-muted-foreground hover:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ExternalLink className="h-4 w-4" /> Open live site
              </a>
            )}
            {project.npm && (
              <a
                href={project.npm}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 px-2 rounded-md text-xs text-muted-foreground hover:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Package className="h-4 w-4" /> Open npm
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </GlowCard>
  )
}
