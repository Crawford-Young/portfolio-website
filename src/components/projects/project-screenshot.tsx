import type { JSX } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { Screenshot } from '@/types'

// Wider than this, a picture squeezed into a phone's width is too small to read (edge-deck's is
// 2560 by 720), so phones show it STRIP_HEIGHT tall (the `h-80` below) and it scrolls sideways.
const STRIP_RATIO = 3
const STRIP_HEIGHT = 320

/** The picture on a project page: the full column wide, or phone-sized when it is portrait. */
export function ProjectScreenshot({ screenshot }: { screenshot: Screenshot }): JSX.Element {
  const portrait = screenshot.height > screenshot.width
  const ratio = screenshot.width / screenshot.height
  const strip = ratio > STRIP_RATIO
  const phoneSlot = strip ? `${Math.round(STRIP_HEIGHT * ratio)}px` : 'calc(100vw - 62px)'
  return (
    <figure className={cn('mt-10', portrait && 'max-w-72')}>
      <div
        className={cn(
          'overflow-hidden rounded-xl border border-border bg-surface p-1.5 shadow-lg',
          strip &&
            'overscroll-x-contain max-md:overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
        )}
        // A keyboard can only scroll what it can focus.
        {...(strip && { role: 'group', 'aria-label': 'Screenshot', tabIndex: 0 })}
      >
        <Image
          src={screenshot.src}
          alt={screenshot.alt}
          width={screenshot.width}
          height={screenshot.height}
          // The largest thing above the fold on wide screens, so it must not wait for lazy loading.
          loading="eager"
          fetchPriority="high"
          // The slot inside the border (2px) and p-1.5 (12px): max-w-72 is 288px, max-w-3xl minus
          // px-page is 720px, and below that the viewport minus px-page, or a strip's own width. calc()
          // for the reason given in flagship-section.tsx; tests/e2e/image-sizes.spec.ts checks
          // these against the layout.
          sizes={portrait ? '274px' : `(min-width: 768px) 706px, ${phoneSlot}`}
          className={cn(
            'h-auto w-full rounded-lg',
            strip && 'max-md:h-80 max-md:w-auto max-md:max-w-none'
          )}
          // Resized copies round their height, which would shift the strip's width by a pixel or two.
          style={strip ? { aspectRatio: ratio } : undefined}
        />
      </div>
      {screenshot.caption && (
        <figcaption className="mt-3 text-sm text-muted-foreground">
          {screenshot.caption}
          {strip && <span className="md:hidden"> Scroll sideways to see the rest.</span>}
        </figcaption>
      )}
    </figure>
  )
}
