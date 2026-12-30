import createMDX from '@next/mdx'
import type { NextConfig } from 'next'
import { securityHeaders } from './src/lib/security-headers'

const nextConfig: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  // Experimental Go route handlers (route.go). Builds need Go on PATH; the
  // version comes from go.mod. Pilot route: src/app/api/go-health/route.go.
  experimental: { goRoutes: true },
  // AVIF first: the photos weigh less than as WebP.
  images: { formats: ['image/avif', 'image/webp'] },
  async headers() {
    return [{ source: '/(.*)', headers: [...securityHeaders] }]
  },
}

const withMDX = createMDX({})

export default withMDX(nextConfig)
