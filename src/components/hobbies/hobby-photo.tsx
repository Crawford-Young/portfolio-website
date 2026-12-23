'use client'

import type { JSX } from 'react'
import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

/** A hobby's photo. One that can't load turns transparent, so the glow behind it shows. */
export function HobbyPhoto({ src, alt }: { src: string; alt: string }): JSX.Element {
  const [failed, setFailed] = useState(false)
  return (
    <Image
      src={src}
      alt={alt}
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
      // Hides the browser's broken-image icon but keeps the alt text for screen readers.
      // next/image repeats an error that came before hydration, so none is missed.
      onError={() => setFailed(true)}
      className={cn('w-full h-full object-cover', failed && 'opacity-0')}
    />
  )
}
