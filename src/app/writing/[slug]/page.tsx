import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { collections, STORY, writingPath, writingSlugs } from '@/data/writing'
import { JsonLd } from '@/components/json-ld'
import { Prose } from '@/components/writing/prose'
import { pageMetadata } from '@/lib/page-metadata'
import { pieceStructuredData } from '@/lib/structured-data'
import { writingContent } from '../content-map'

type Params = { params: Promise<{ slug: string }> }

export const dynamicParams = false

export function generateStaticParams() {
  return writingSlugs().map((slug) => ({ slug }))
}

function pieceFor(slug: string): { title: string; description: string; isStory: boolean } {
  const collection = collections.find((c) => c.slug === slug)
  const { title, description } = collection ?? STORY
  return { title, description, isStory: !collection }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const { title, description } = pieceFor(slug)
  return pageMetadata({ title, description, path: writingPath(slug), type: 'article' })
}

export default async function WritingPiecePage({ params }: Params) {
  const { slug } = await params
  const loader = writingContent[slug]
  if (!loader) notFound()
  const { default: Content } = await loader()
  const { title, description, isStory } = pieceFor(slug)
  return (
    <div className="mx-auto max-w-2xl px-page py-16">
      <JsonLd
        data={pieceStructuredData({
          type: isStory ? 'ShortStory' : 'Collection',
          title,
          description,
          path: writingPath(slug),
          hub: { title: 'Writing', path: '/writing' },
        })}
      />
      <Link
        href="/writing"
        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm text-muted-foreground hover:text-foreground transition-colors motion-reduce:transition-none mb-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" /> Back to writing
      </Link>
      <Prose>
        <Content />
      </Prose>
    </div>
  )
}
