import type { Metadata } from 'next'
import { EmptyState, Separator } from '@/lib/ui'
import { WorkTimelineItem, EducationTimelineItem } from '@/components/experience/timeline-item'
import { workExperience, education } from '@/data/experience'
import { pageMetadata } from '@/lib/page-metadata'

export const metadata: Metadata = pageMetadata({
  title: 'Experience',
  description:
    'Where Crawford Young has worked and studied: software engineering at Aderant and FloQast, summers at Camp Rockmont, and computer science at Auburn University.',
  path: '/experience',
  type: 'website',
})

export default function ExperiencePage() {
  return (
    <div className="mx-auto max-w-3xl px-page py-16">
      <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent mb-3">
        Career &amp; education
      </p>
      <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.03em] mb-3">Experience</h1>
      <p className="text-muted-foreground mb-14">
        Where I&apos;ve worked and what I&apos;ve built.
      </p>

      <section>
        <p className="text-[0.625rem] font-semibold text-accent uppercase tracking-[0.15em] mb-8">
          Work
        </p>
        {workExperience.length > 0 ? (
          workExperience.map((item, i) => (
            <WorkTimelineItem key={item.id} item={item} isLast={i === workExperience.length - 1} />
          ))
        ) : (
          <EmptyState message="No work experience listed yet." />
        )}
      </section>

      <Separator className="my-12" />

      <section>
        <p className="text-[0.625rem] font-semibold text-accent uppercase tracking-[0.15em] mb-8">
          Education
        </p>
        {education.length > 0 ? (
          education.map((item, i) => (
            <EducationTimelineItem key={item.id} item={item} isLast={i === education.length - 1} />
          ))
        ) : (
          <EmptyState message="No education listed yet." />
        )}
      </section>
    </div>
  )
}
