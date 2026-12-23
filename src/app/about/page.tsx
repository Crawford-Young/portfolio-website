import type { Metadata } from 'next'
import AboutContent from '@/content/about.mdx'
import { JsonLd } from '@/components/json-ld'
import { Prose } from '@/components/writing/prose'
import { pageMetadata } from '@/lib/page-metadata'
import { aboutStructuredData } from '@/lib/structured-data'

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description:
    'Crawford Young is an associate software engineer at Aderant in Atlanta. How he got into computer science, his years at Auburn, and his life outside work.',
  path: '/about',
  type: 'profile',
})

export default function AboutPage(): React.JSX.Element {
  return (
    <div className="mx-auto max-w-2xl px-page py-16">
      <JsonLd data={aboutStructuredData} />
      <Prose>
        <AboutContent />
      </Prose>
    </div>
  )
}
