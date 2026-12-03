'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { HobbyDetailList } from './hobby-detail-list'
import type { Hobby } from '@/types'

export function HobbySection({ hobby, reverse = false }: { hobby: Hobby; reverse?: boolean }) {
  const [imgError, setImgError] = useState(false)

  return (
    <section
      className={cn(
        'relative rounded-2xl border border-border/60 overflow-hidden',
        'flex flex-col md:flex-row items-start gap-8 p-8 md:p-10',
        'bg-surface/40 backdrop-blur-md',
        'motion-safe:transition-shadow motion-safe:duration-300',
        'hover:border-border hover:shadow-lg hover:shadow-black/20',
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

      {/* Photo */}
      <div className="w-full md:w-56 h-44 md:h-56 rounded-xl border border-border/50 overflow-hidden shrink-0">
        {hobby.photo && !imgError ? (
          <Image
            src={hobby.photo}
            alt={hobby.title}
            width={224}
            height={224}
            // md:w-56 column on desktop. On phones the photo spans the card: the viewport minus
            // the page's px-6 and the card's p-8 and border (116px). calc() rather than a bare
            // 100vw, which makes next/image drop every candidate under 640w.
            sizes="(min-width: 768px) 224px, calc(100vw - 116px)"
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div
            className="w-full h-full"
            style={{
              background: `radial-gradient(ellipse at center, ${hobby.accentColor}, transparent 70%)`,
            }}
          />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-3">{hobby.title}</h2>
        <p className="text-muted-foreground leading-relaxed text-sm md:text-base mb-5">
          {hobby.description}
        </p>

        {hobby.details.length > 0 && <HobbyDetailList details={hobby.details} />}
      </div>
    </section>
  )
}
