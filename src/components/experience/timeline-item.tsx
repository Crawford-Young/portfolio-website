import { Badge, CountUp } from '@/lib/ui'
import { cn } from '@/lib/utils'
import type { WorkExperience, Education } from '@/types'

export function WorkTimelineItem({
  item,
  isLast = false,
}: {
  item: WorkExperience
  isLast?: boolean
}) {
  return (
    <div className="relative flex gap-page print:break-inside-avoid">
      <div className="flex flex-col items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-accent shrink-0 mt-1.5 ring-4 ring-background" />
        {!isLast && <div className="w-px flex-1 bg-border mt-2 min-h-[2rem]" />}
      </div>
      <div className={cn('min-w-0 flex-1', isLast ? 'pb-0' : 'pb-10')}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-bold text-foreground tracking-tight">{item.company}</h2>
            <p className="text-sm text-muted-foreground">{item.role}</p>
          </div>
          <div className="flex w-full shrink-0 flex-wrap items-center gap-2 sm:w-auto sm:flex-col sm:items-end sm:gap-1">
            <Badge variant="secondary" className="text-xs">
              {item.type}
            </Badge>
            <span className="text-xs font-mono tabular-nums text-muted-foreground">
              {item.period}
            </span>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">{item.location}</p>
        {item.stats && (
          <div className="rounded-lg border border-border/30 bg-surface/30 px-4 py-3 inline-flex flex-wrap gap-x-8 gap-y-3 mt-4 mb-3">
            {item.stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-bold font-mono tabular-nums text-accent">
                  <CountUp to={s.value} suffix={s.suffix} />
                </p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        )}
        {item.bullets && (
          <ul className="mt-3 space-y-2">
            {item.bullets.map((b, i) => (
              <li
                key={i}
                className="text-sm text-muted-foreground leading-relaxed flex gap-[min(0.5rem,2.5vw)]"
              >
                <span className="text-accent mt-1.5 shrink-0 text-[min(0.875rem,4.4vw)] leading-none">
                  –
                </span>
                <span className="min-w-0">{b}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export function EducationTimelineItem({
  item,
  isLast = false,
}: {
  item: Education
  isLast?: boolean
}) {
  return (
    <div className="relative flex gap-page print:break-inside-avoid">
      <div className="flex flex-col items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-border shrink-0 mt-1.5 ring-4 ring-background" />
        {!isLast && <div className="w-px flex-1 bg-border mt-2 min-h-[2rem]" />}
      </div>
      <div className={cn('min-w-0 flex-1', isLast ? 'pb-0' : 'pb-10')}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-semibold text-foreground tracking-tight">{item.institution}</h2>
            <p className="text-sm text-muted-foreground">{item.degree}</p>
          </div>
          <span className="w-full shrink-0 text-xs font-mono tabular-nums text-muted-foreground sm:w-auto">
            {item.period}
          </span>
        </div>
        {item.achievements && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {item.achievements.map((a) => (
              <Badge
                key={a}
                variant="outline"
                className="max-w-full whitespace-normal text-xs wrap-anywhere"
              >
                {a}
              </Badge>
            ))}
          </div>
        )}
        {item.activities && (
          <ul className="mt-3 space-y-1">
            {item.activities.map((a) => (
              <li key={a} className="text-xs text-muted-foreground flex gap-2">
                <span className="text-accent">–</span> {a}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
