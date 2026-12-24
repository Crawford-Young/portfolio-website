import Link from 'next/link'
import { Card, CardContent } from '@/lib/ui'
import { GlowCard } from '@/components/effects/glow-card'
import { GithubIcon } from '@/components/icons/brand-icons'
import { getGitHubProfile, getGitHubStars } from '@/server/queries/github'

const BADGES = ['Quickdraw', 'Pull Shark', 'YOLO']

export async function GitHubStatsCard() {
  const [profile, starsResult] = await Promise.all([getGitHubProfile(), getGitHubStars()])
  const unavailable = profile.unavailable || starsResult.unavailable

  const stats = unavailable
    ? []
    : [
        ...(starsResult.stars > 0 ? [{ label: 'Stars', value: String(starsResult.stars) }] : []),
        { label: 'Repos', value: String(profile.repos) },
        { label: 'Followers', value: String(profile.followers) },
      ]

  return (
    <GlowCard className="h-full">
      <Card className="h-full bg-surface border-border">
        <CardContent className="p-6 flex flex-col gap-4 h-full">
          <div className="flex items-center gap-2">
            <GithubIcon className="h-4 w-4 text-accent" />
            <p className="text-[0.625rem] font-semibold text-accent uppercase tracking-[0.15em]">
              GitHub
            </p>
          </div>
          {unavailable ? (
            <p className="text-sm text-muted-foreground leading-relaxed">
              GitHub stats are temporarily unavailable.
            </p>
          ) : (
            <div className="flex gap-6">
              {stats.map(({ label, value }) => (
                <div key={label}>
                  <p className="text-2xl font-bold font-mono tabular-nums text-foreground">
                    {value}
                  </p>
                  <p className="text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {BADGES.map((b) => (
              <span
                key={b}
                className="text-xs bg-surface-raised text-zinc-600 dark:text-muted-foreground px-2 py-0.5 rounded-full border border-border"
              >
                {b}
              </span>
            ))}
          </div>
          <Link
            href="https://github.com/Crawford-Young"
            target="_blank"
            rel="noreferrer"
            className="mt-auto inline-flex min-h-11 items-center self-start rounded-md text-xs text-muted-foreground hover:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            @Crawford-Young
          </Link>
        </CardContent>
      </Card>
    </GlowCard>
  )
}
