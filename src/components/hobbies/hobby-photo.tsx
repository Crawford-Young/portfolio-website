'use client'

import type { JSX } from 'react'
import { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface HobbyPhotoProps {
  readonly src: string
  readonly alt: string
}

/** A hobby's photo. One that can't load turns transparent, so the glow behind it shows. */
export function HobbyPhoto({ src, alt }: HobbyPhotoProps): JSX.Element {
  const [failed, setFailed] = useState(false)
  return (
    <Image
      src={src}
      alt={alt}
      width={224}
      height={224}
      // md:w-56 column on desktop, 222px inside its 1px border. On phones the photo spans
      // the card: the viewport minus the page's px-page, the card's p-8 and border (116px).
      // calc() rather than a bare 100vw: next/image's /(^|\s)(1?\d?\d)vw/ match on a bare
      // 100vw drops every candidate under 640w, and doesn't match vw after `(` (a Next
      // quirk an upgrade could change). tests/e2e/image-sizes.spec.ts checks the chosen
      // candidate against Next's full candidate list, so a changed quirk or a stale slot
      // fails there.
      sizes="(min-width: 768px) 222px, calc(100vw - 116px)"
      // Hides the browser's broken-image icon but keeps the alt text for screen readers. Without
      // javascript the icon stays.
      // next/image repeats an error that came before hydration, so none is missed.
      onError={() => setFailed(true)}
      // A resize can pick another size of the photo, and that one may load. next/image can also
      // call this for a photo that failed, hence the check.
      onLoad={(event) => setFailed(event.currentTarget.naturalWidth === 0)}
      className={cn('w-full h-full object-cover', failed && 'opacity-0')}
    />
  )
}
