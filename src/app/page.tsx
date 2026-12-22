import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { EmptyState } from '@/lib/ui'
import { Hero } from '@/components/home/hero'
import { FlagshipSection } from '@/components/home/flagship-section'
import { ProjectCard } from '@/components/projects/project-card'
import { BentoGrid, BentoCell } from '@/components/home/bento-grid'
import { AboutCard } from '@/components/home/about-card'
import { HobbiesTeaserCard } from '@/components/home/hobbies-teaser-card'
import { ContactCard } from '@/components/home/contact-card'
import { GitHubStatsCard } from '@/components/home/github-stats-card'
import { projects } from '@/data/projects'
import { SITE_OPEN_GRAPH } from '@/lib/page-metadata'
import { homeStructuredData, serializeJsonLd } from '@/lib/structured-data'

// Canonical lives here, not in the root layout: a layout-level canonical would be
// inherited by any future page that forgets its own and point it at the home page.
// The title and description for '/' come from the root layout; the openGraph block is
// repeated here so the share image is served from SITE_URL (see SITE_OPEN_GRAPH).
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: SITE_OPEN_GRAPH,
}

export default function HomePage() {
  const flagships = projects.filter((p) => p.flagship)
  const rest = projects.filter((p) => !p.flagship)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeStructuredData) }}
      />
      <Hero />
      <div className="mx-auto max-w-5xl px-6 pb-16 flex flex-col gap-20">
        {/* Flagship showcases */}
        {flagships.length > 0 ? (
          <div className="flex flex-col gap-16 md:gap-24">
            {flagships.map((p, i) => (
              <FlagshipSection key={p.slug} project={p} reverse={i % 2 === 1} />
            ))}
          </div>
        ) : (
          <EmptyState message="No featured projects yet." />
        )}

        {/* Other projects */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight mb-6">More projects</h2>
          {rest.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rest.map((p) => (
                <ProjectCard key={p.slug} project={p} />
              ))}
            </div>
          ) : (
            <EmptyState message="No additional projects yet." />
          )}
          <Link
            href="/projects"
            className="mt-6 inline-flex min-h-11 items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            All projects <ArrowRight className="h-4 w-4" />
          </Link>
        </section>

        {/* The builder — person strip */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight mb-6">About the builder</h2>
          <BentoGrid>
            <BentoCell span="wide">
              <AboutCard />
            </BentoCell>
            <BentoCell>
              <HobbiesTeaserCard />
            </BentoCell>
            <BentoCell>
              <GitHubStatsCard />
            </BentoCell>
            <BentoCell span="wide" id="contact">
              <ContactCard />
            </BentoCell>
          </BentoGrid>
        </section>
      </div>
    </>
  )
}
