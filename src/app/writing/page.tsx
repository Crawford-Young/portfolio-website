import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, ExternalLink } from 'lucide-react'
import {
  Card,
  CardContent,
  EmptyState,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/lib/ui'
import { Spotlight } from '@/components/effects/spotlight'
import { GlowCard } from '@/components/effects/glow-card'
import { Prose } from '@/components/writing/prose'
import WritingIntro from '@/content/hubs/writing.mdx'
import { collections, STORY, writingPath } from '@/data/writing'
import { pageMetadata } from '@/lib/page-metadata'

const SUBSTACK_URL = 'https://crawfordyoung.substack.com/'
const SINGLE_POEM_COUNT = 1

export const metadata: Metadata = pageMetadata({
  title: 'Writing',
  description: 'Poetry collections and a short story — plus where to read more on Substack.',
  path: '/writing',
  type: 'website',
})

function poemCountLabel(count: number): string {
  return count === SINGLE_POEM_COUNT ? '1 poem' : `${count} poems`
}

export default function WritingPage(): React.JSX.Element {
  return (
    <div className="mx-auto max-w-5xl px-page py-16">
      <Spotlight className="rounded-2xl mb-6">
        <div className="py-8 px-2">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-3">Words</p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.03em]">Writing</h1>
          <p className="mt-3 text-muted-foreground max-w-md">
            Poetry collections and a short story, plus where to read more.
          </p>
        </div>
      </Spotlight>
      <div className="mb-8 max-w-2xl px-2">
        <Prose as="div">
          <WritingIntro />
        </Prose>
      </div>
      <TooltipProvider>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {collections.length > 0 ? (
            collections.map((collection) => (
              <GlowCard key={collection.slug} className="h-full">
                <Card className="h-full transition-colors motion-reduce:transition-none group">
                  <CardContent className="p-[min(1.5rem,10vw)] flex flex-col gap-4 h-full">
                    <div className="flex flex-wrap items-start justify-between gap-x-4">
                      <h2 className="font-semibold text-foreground tracking-tight text-base leading-snug min-w-0 flex-1 basis-32">
                        {collection.title}
                      </h2>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Link
                            href={writingPath(collection.slug)}
                            aria-label={`Read ${collection.title}`}
                            className="ml-auto shrink-0 -mr-2 -mt-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground group-hover:text-accent transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </TooltipTrigger>
                        <TooltipContent className="max-w-[min(20rem,calc(100vw-2rem))]">
                          Read {collection.title}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      {collection.description}
                    </p>
                    <span className="text-xs text-muted-foreground">
                      {poemCountLabel(collection.poems.length)}
                    </span>
                  </CardContent>
                </Card>
              </GlowCard>
            ))
          ) : (
            <EmptyState message="No collections published yet." className="md:col-span-2" />
          )}
          <GlowCard className="h-full">
            <Card className="h-full transition-colors motion-reduce:transition-none group">
              <CardContent className="p-[min(1.5rem,10vw)] flex flex-col gap-4 h-full">
                <div className="flex flex-wrap items-start justify-between gap-x-4">
                  <h2 className="font-semibold text-foreground tracking-tight text-base leading-snug min-w-0 flex-1 basis-32">
                    {STORY.title}
                  </h2>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        href={writingPath(STORY.slug)}
                        aria-label={`Read ${STORY.title}`}
                        className="ml-auto shrink-0 -mr-2 -mt-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground group-hover:text-accent transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent className="max-w-[min(20rem,calc(100vw-2rem))]">
                      Read {STORY.title}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  {STORY.description}
                </p>
                <span className="text-xs text-muted-foreground">Short story</span>
              </CardContent>
            </Card>
          </GlowCard>
          <GlowCard className="h-full">
            <Card className="h-full transition-colors motion-reduce:transition-none group">
              <CardContent className="p-[min(1.5rem,10vw)] flex flex-col gap-4 h-full">
                <div className="flex flex-wrap items-start justify-between gap-x-4">
                  <h2 className="font-semibold text-foreground tracking-tight text-base leading-snug min-w-0 flex-1 basis-32">
                    Read these on Substack
                  </h2>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <a
                        href={SUBSTACK_URL}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open Substack"
                        className="ml-auto shrink-0 -mr-2 -mt-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground group-hover:text-accent transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </TooltipTrigger>
                    <TooltipContent>Open Substack</TooltipContent>
                  </Tooltip>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                  New poems and stories land on Substack as they&apos;re written — read everything
                  there.
                </p>
                <a
                  href={SUBSTACK_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center self-start rounded-md text-xs text-muted-foreground hover:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Read on Substack
                </a>
              </CardContent>
            </Card>
          </GlowCard>
        </div>
      </TooltipProvider>
    </div>
  )
}
