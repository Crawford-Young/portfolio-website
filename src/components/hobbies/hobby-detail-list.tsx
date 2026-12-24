import {
  Trophy,
  Users,
  Waves,
  TreePine,
  Music,
  Guitar,
  Sparkles,
  BarChart2,
  Sword,
  Rocket,
  Crosshair,
  Shield,
  Gamepad2,
  Mic2,
  BookOpen,
  Feather,
  Quote,
  PenLine,
  ExternalLink,
  ChevronDown,
} from 'lucide-react'
import { DisclosureKeys } from './disclosure-keys'
import type { HobbyDetail } from '@/types'

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Trophy,
  Users,
  Waves,
  TreePine,
  Music,
  Guitar,
  Sparkles,
  BarChart2,
  Sword,
  Rocket,
  Crosshair,
  Shield,
  Gamepad2,
  Mic2,
  BookOpen,
  Feather,
  Quote,
  PenLine,
}

interface HobbyDetailListProps {
  /** Opening one item closes the others in the same group. */
  readonly group: string
  readonly details: readonly HobbyDetail[]
}

export function HobbyDetailList({ group, details }: HobbyDetailListProps): React.JSX.Element {
  const expandable = details.filter((d) => !d.href)
  const links = details.filter((d) => d.href)

  return (
    // Under 8rem of width (a phone with the text size doubled) the leading icons go, so that the
    // labels keep room for whole words.
    <div className="@container">
      {/* Native disclosures, not the library Accordion: they work without javascript, their text is
          in the served html, and they leave a phone less to hydrate. */}
      <DisclosureKeys>
        {expandable.map((d) => {
          const Icon = ICONS[d.icon] ?? Music
          return (
            <details key={d.id} name={group} className="disclosure group border-b border-border/50">
              <summary className="flex cursor-pointer select-none list-none items-center justify-between py-3 text-sm font-medium text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                <h3 className="flex min-w-0 items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-muted-foreground @max-[8rem]:hidden" />
                  <span className="min-w-0">{d.label}</span>
                </h3>
                <ChevronDown className="size-4 @max-[8rem]:size-3 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <div className="disclosure-panel">
                <div>
                  <p className="pb-4 text-sm leading-relaxed text-muted-foreground">{d.detail}</p>
                </div>
              </div>
            </details>
          )
        })}
      </DisclosureKeys>
      {links.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {links.map((d) => {
            const Icon = ICONS[d.icon] ?? Music
            return (
              <a
                key={d.id}
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex max-w-full min-h-11 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 @max-[8rem]:gap-1 @max-[8rem]:px-1 text-sm transition-colors motion-reduce:transition-none hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon className="h-4 w-4 shrink-0 text-muted-foreground @max-[8rem]:hidden" />
                <span className="min-w-0">{d.label}</span>
                <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground/60" />
              </a>
            )
          })}
        </div>
      )}
    </div>
  )
}
