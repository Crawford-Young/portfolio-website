import Image from 'next/image'
import { cn } from '@/lib/utils'
import { HobbyDetailList } from './hobby-detail-list'
import type { Hobby } from '@/types'

export function HobbySection({ hobby, reverse = false }: { hobby: Hobby; reverse?: boolean }) {
  const glow = `radial-gradient(ellipse at center, ${hobby.accentColor}, transparent 70%)`
  return (
    <section
      className={cn(
        'relative rounded-xl border border-border bg-card shadow overflow-hidden',
        'flex flex-col md:flex-row items-start gap-8 p-8 md:p-10',
        'motion-safe:transition-shadow motion-safe:duration-300',
        'hover:shadow-lg',
        reverse && 'md:flex-row-reverse'
      )}
      style={{ boxShadow: `0 1px 0 0 ${hobby.accentColor} inset` }}
    >
      {/* Accent top strip */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px opacity-80"
        style={{
          background: `linear-gradient(90deg, transparent, ${hobby.accentColor}, transparent)`,
        }}
      />

      {/* Photo, over a glow in the hobby's colour that shows while it loads or if it can't */}
      <div
        className="relative w-full md:w-56 h-44 md:h-56 rounded-xl border border-border/50 overflow-hidden shrink-0"
        style={{ background: glow }}
      >
        {hobby.photo && (
          <Image
            src={hobby.photo}
            alt={hobby.title}
            width={224}
            height={224}
            // md:w-56 column on desktop, 222px inside its 1px border. On phones the photo spans
            // the card: the viewport minus the page's px-6, the card's p-8 and border (116px).
            // calc() rather than a bare 100vw: next/image's /(^|\s)(1?\d?\d)vw/ match on a bare
            // 100vw drops every candidate under 640w, and doesn't match vw after `(` (a Next
            // quirk an upgrade could change). tests/e2e/image-sizes.spec.ts checks the chosen
            // candidate against Next's full candidate list, so a changed quirk or a stale slot
            // fails there.
            sizes="(min-width: 768px) 222px, calc(100vw - 116px)"
            // A pseudo-element renders on an img only when the picture failed, so this one hides
            // the browser's broken-image icon without any javascript.
            className="w-full h-full object-cover after:absolute after:inset-0 after:bg-card after:bg-(image:--glow)"
            style={{ '--glow': glow } as React.CSSProperties}
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">{hobby.title}</h2>
        <p className="text-muted-foreground leading-relaxed text-sm md:text-base mb-5">
          {hobby.description}
        </p>

        {hobby.details.length > 0 && <HobbyDetailList group={hobby.id} details={hobby.details} />}
      </div>
    </section>
  )
}
