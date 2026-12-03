import { describe, it, expect } from 'vitest'
import { contentSecurityPolicy, securityHeaders } from '@/lib/security-headers'

// Hosts AdSense needs, per Google's published CSP guidance for AdSense: the loader and
// its follow-up scripts, the ad iframes, and their reporting/measurement requests.
const ADSENSE_SCRIPT_HOSTS = [
  'https://pagead2.googlesyndication.com',
  'https://*.googlesyndication.com',
  'https://*.google.com',
  'https://*.doubleclick.net',
  'https://*.googleadservices.com',
  'https://*.adtrafficquality.google',
]
const ADSENSE_FRAME_HOSTS = [
  'https://*.googlesyndication.com',
  'https://*.doubleclick.net',
  'https://*.google.com',
  'https://*.adtrafficquality.google',
]
const ADSENSE_CONNECT_HOSTS = [
  'https://*.googlesyndication.com',
  'https://*.google.com',
  'https://*.doubleclick.net',
  'https://*.adtrafficquality.google',
]

function directive(name: string): string[] {
  const entry = contentSecurityPolicy
    .split(';')
    .map((part) => part.trim().split(/\s+/))
    .find(([key]) => key === name)
  if (!entry) throw new Error(`missing directive ${name}`)
  return entry.slice(1)
}

describe('content security policy', () => {
  // Exact, not "contains": widening a source list (say, adding * or https:) must fail.
  it('lets the AdSense loader and its scripts run, and nothing else', () => {
    expect(directive('script-src')).toEqual([
      "'self'",
      "'unsafe-eval'",
      "'unsafe-inline'",
      ...ADSENSE_SCRIPT_HOSTS,
    ])
  })

  it('lets AdSense render its ad iframes, and nothing else', () => {
    expect(directive('frame-src')).toEqual(["'self'", ...ADSENSE_SCRIPT_HOSTS])
    expect(directive('frame-src')).toEqual(expect.arrayContaining(ADSENSE_FRAME_HOSTS))
  })

  it('lets AdSense make its requests, and nothing else', () => {
    expect(directive('connect-src')).toEqual(["'self'", ...ADSENSE_SCRIPT_HOSTS])
    expect(directive('connect-src')).toEqual(expect.arrayContaining(ADSENSE_CONNECT_HOSTS))
  })

  it('keeps the unchanged directives exactly', () => {
    expect(directive('default-src')).toEqual(["'self'"])
    expect(directive('style-src')).toEqual(["'self'", "'unsafe-inline'"])
    expect(directive('img-src')).toEqual(["'self'", 'blob:', 'data:', 'https:'])
    expect(directive('font-src')).toEqual(["'self'"])
    expect(directive('object-src')).toEqual(["'none'"])
    expect(directive('base-uri')).toEqual(["'self'"])
    expect(directive('form-action')).toEqual(["'self'"])
    expect(directive('frame-ancestors')).toEqual(["'none'"])
    expect(contentSecurityPolicy).toContain('upgrade-insecure-requests')
  })
})

describe('security headers', () => {
  it('ships every header with its exact value', () => {
    expect(securityHeaders).toEqual([
      { key: 'X-DNS-Prefetch-Control', value: 'on' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'Content-Security-Policy', value: contentSecurityPolicy },
    ])
  })
})
