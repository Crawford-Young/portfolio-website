import type { Metadata } from 'next'
import { Button, EmptyState } from '@/lib/ui'
import { Spotlight } from '@/components/effects/spotlight'
import { ProjectCard } from '@/components/projects/project-card'
import { Prose } from '@/components/writing/prose'
import ProjectsIntro from '@/content/hubs/projects.mdx'
import { projects, projectSections } from '@/data/projects'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata: Metadata = pageMetadata({
  title: 'Projects',
  description:
    'Personal projects by Crawford Young: web apps, developer tools and games, from live products to works in progress.',
  path: '/projects',
  type: 'website',
})

export default function ProjectsPage() {
  const sections = projectSections
    .map((section) => ({
      ...section,
      items: projects.filter((p) => p.category === section.category),
    }))
    .filter((section) => section.items.length > 0)

  return (
    <div className="mx-auto max-w-5xl px-page py-16">
      <Spotlight className="rounded-2xl mb-6">
        <div className="py-8 px-2">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-3">
            Selected work
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.03em]">Projects</h1>
          <p className="mt-3 text-muted-foreground max-w-md">
            Web apps and tools first, then games. The unfinished ones are marked.
          </p>
        </div>
      </Spotlight>
      <div className="mb-8 max-w-2xl px-2">
        <Prose as="div">
          <ProjectsIntro />
        </Prose>
      </div>
      {sections.length > 0 ? (
        <>
          <nav aria-label="Project sections" className="mb-8 flex flex-wrap gap-2 px-2">
            {sections.map(({ category, title }) => (
              <Button
                key={category}
                asChild
                variant="outline"
                className="h-auto min-h-11 whitespace-normal"
              >
                <a href={`#${category}`}>{title}</a>
              </Button>
            ))}
          </nav>
          {sections.map(({ category, title, items }) => (
            <section
              key={category}
              id={category}
              aria-labelledby={`${category}-heading`}
              className="mb-16 last:mb-0"
            >
              <h2
                id={`${category}-heading`}
                className="mb-6 px-2 text-2xl font-bold tracking-[-0.02em]"
              >
                {title}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...items.filter((p) => p.flagship), ...items.filter((p) => !p.flagship)].map(
                  (p) => (
                    <div key={p.slug} className={p.flagship ? 'md:col-span-2' : undefined}>
                      <ProjectCard project={p} featured={p.flagship} />
                    </div>
                  )
                )}
              </div>
            </section>
          ))}
        </>
      ) : (
        <EmptyState message="No projects listed yet." />
      )}
    </div>
  )
}
