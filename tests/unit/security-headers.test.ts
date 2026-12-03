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
  it('lets the AdSense loader and its scripts run', () => {
    expect(directive('script-src')).toEqual(
      expect.arrayContaining(["'self'", ...ADSENSE_SCRIPT_HOSTS])
    )
  })

  it('lets AdSense render its ad iframes', () => {
    expect(directive('frame-src')).toEqual(
      expect.arrayContaining(["'self'", ...ADSENSE_FRAME_HOSTS])
    )
  })

  it('lets AdSense make its requests', () => {
    expect(directive('connect-src')).toEqual(
      expect.arrayContaining(["'self'", ...ADSENSE_CONNECT_HOSTS])
    )
  })

  it('still loads images over https only', () => {
    expect(directive('img-src')).toEqual(expect.arrayContaining(["'self'", 'https:']))
  })

  it('keeps the lockdown directives', () => {
    expect(directive('default-src')).toEqual(["'self'"])
    expect(directive('object-src')).toEqual(["'none'"])
    expect(directive('base-uri')).toEqual(["'self'"])
    expect(directive('form-action')).toEqual(["'self'"])
    expect(directive('frame-ancestors')).toEqual(["'none'"])
    expect(contentSecurityPolicy).toContain('upgrade-insecure-requests')
  })

  it('ships the policy in the header set', () => {
    expect(securityHeaders).toContainEqual({
      key: 'Content-Security-Policy',
      value: contentSecurityPolicy,
    })
  })
})
