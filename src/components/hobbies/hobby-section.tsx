import { cn } from '@/lib/utils'
import { HobbyDetailList } from './hobby-detail-list'
import { HobbyPhoto } from './hobby-photo'
import type { Hobby } from '@/types'

export function HobbySection({ hobby, reverse = false }: { hobby: Hobby; reverse?: boolean }) {
  return (
    <section
      className={cn(
        'relative rounded-xl border border-border bg-card shadow overflow-hidden',
        'flex flex-col md:flex-row items-start gap-8 p-[min(2rem,10vw)] md:p-10',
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
        style={{
          background: `radial-gradient(ellipse at center, ${hobby.accentColor}, transparent 70%)`,
        }}
      >
        {hobby.photo && <HobbyPhoto src={hobby.photo} alt={hobby.title} />}
      </div>

      <div className="w-full md:w-auto flex-1 min-w-0">
        <h2 className="text-2xl max-md:text-[min(1.5rem,9vw)] md:text-3xl font-bold tracking-tight mb-3">
          {hobby.title}
        </h2>
        <p className="text-muted-foreground leading-relaxed text-sm md:text-base mb-5">
          {hobby.description}
        </p>

        {hobby.details.length > 0 && <HobbyDetailList group={hobby.id} details={hobby.details} />}
      </div>
    </section>
  )
}
