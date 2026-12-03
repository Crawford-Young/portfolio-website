import createMDX from '@next/mdx'
import type { NextConfig } from 'next'
import { securityHeaders } from './src/lib/security-headers'

const nextConfig: NextConfig = {
  pageExtensions: ['ts', 'tsx', 'mdx'],
  async headers() {
    return [{ source: '/(.*)', headers: [...securityHeaders] }]
  },
}

const withMDX = createMDX({})

export default withMDX(nextConfig)
