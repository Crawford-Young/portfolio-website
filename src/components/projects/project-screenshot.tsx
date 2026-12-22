import type { JSX } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { Screenshot } from '@/types'

/** The picture on a project page: the full column wide, or phone-sized when it is portrait. */
export function ProjectScreenshot({ screenshot }: { screenshot: Screenshot }): JSX.Element {
  const portrait = screenshot.height > screenshot.width
  return (
    <figure className={cn('mt-10', portrait && 'max-w-72')}>
      <div className="overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-lg">
        <Image
          src={screenshot.src}
          alt={screenshot.alt}
          width={screenshot.width}
          height={screenshot.height}
          // The largest thing above the fold on wide screens, so it must not wait for lazy loading.
          loading="eager"
          fetchPriority="high"
          // The slot inside the border (2px) and p-1.5 (12px): max-w-72 is 288px, max-w-3xl minus
          // px-6 is 720px, and below that the viewport minus px-6. calc() for the reason given in
          // flagship-section.tsx; tests/e2e/image-sizes.spec.ts checks these against the layout.
          sizes={portrait ? '274px' : '(min-width: 768px) 706px, calc(100vw - 62px)'}
          className="h-auto w-full rounded-lg"
        />
      </div>
      {screenshot.caption && (
        <figcaption className="mt-3 text-sm text-muted-foreground">{screenshot.caption}</figcaption>
      )}
    </figure>
  )
}
