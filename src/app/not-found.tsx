import type { Metadata } from 'next'
import Link from 'next/link'
import { Button, ErrorPage } from '@/lib/ui'

export const metadata: Metadata = { title: 'Not found' }

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-page py-16">
      <ErrorPage
        code={404}
        action={
          <Button asChild className="min-h-11">
            <Link href="/">Back to home</Link>
          </Button>
        }
      />
    </div>
  )
}
