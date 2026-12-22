'use client'

import '@/app/globals.css'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { RouteErrorFallback } from '@/lib/ui'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-screen items-center justify-center bg-background text-foreground font-sans antialiased">
        <RouteErrorFallback error={error} reset={reset} homeHref="/" />
      </body>
    </html>
  )
}
