import { Suspense } from 'react'
import type { Metadata } from 'next'
import { EmptyState } from '@/lib/ui'
import { HobbySection } from '@/components/hobbies/hobby-section'
import { Prose } from '@/components/writing/prose'
import HobbiesIntro from '@/content/hubs/hobbies.mdx'
import { hobbies } from '@/data/hobbies'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata: Metadata = pageMetadata({
  title: 'Hobbies',
  description:
    'What Crawford Young does outside of work: hiking and camping, five instruments, chess, video games, and writing poems and short stories.',
  path: '/hobbies',
  type: 'website',
})

export default function HobbiesPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="text-center mb-12">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-3">
          Life outside the terminal
        </p>
        <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.03em]">Beyond the code</h1>
        <p className="mt-3 text-muted-foreground max-w-sm mx-auto text-sm leading-relaxed">
          What I do when I&apos;m not at a keyboard. (Sometimes also at a keyboard.)
        </p>
      </div>

      <div className="mx-auto mb-12 max-w-2xl">
        <Prose as="div">
          <HobbiesIntro />
        </Prose>
      </div>

      {hobbies.length > 0 ? (
        <div className="flex flex-col gap-5">
          {hobbies.map((hobby, i) => (
            // Nothing here suspends. Each boundary hydrates in a task of its own, so the page's
            // accordions don't block the main thread in one go on a phone.
            <Suspense key={hobby.id}>
              <HobbySection hobby={hobby} reverse={i % 2 === 1} />
            </Suspense>
          ))}
        </div>
      ) : (
        <EmptyState message="No hobbies listed yet." />
      )}
    </div>
  )
}
