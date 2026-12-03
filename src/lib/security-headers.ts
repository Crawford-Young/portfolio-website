// Response headers for every route (wired in next.config.ts). Lives in src/lib so the
// policy is unit-tested and counted by coverage; next.config.ts only applies it.

// Hosts Google AdSense needs (Google's CSP guidance for AdSense): the adsbygoogle loader and
// the scripts it pulls, the ad iframes, and their measurement/fraud-check requests. Without
// them the browser refuses the loader and ads never render; the verification meta tag in
// the root layout works either way.
const ADSENSE_HOSTS: readonly string[] = [
  'https://pagead2.googlesyndication.com',
  'https://*.googlesyndication.com',
  'https://*.google.com',
  'https://*.doubleclick.net',
  'https://*.googleadservices.com',
  'https://*.adtrafficquality.google',
]

const DIRECTIVES: readonly (readonly string[])[] = [
  ["default-src 'self'"],
  ["script-src 'self' 'unsafe-eval' 'unsafe-inline'", ...ADSENSE_HOSTS],
  ["style-src 'self' 'unsafe-inline'"],
  ["img-src 'self' blob: data: https:"],
  ["font-src 'self'"],
  ["connect-src 'self'", ...ADSENSE_HOSTS],
  ["frame-src 'self'", ...ADSENSE_HOSTS],
  ["object-src 'none'"],
  ["base-uri 'self'"],
  ["form-action 'self'"],
  ["frame-ancestors 'none'"],
  ['upgrade-insecure-requests'],
]

export const contentSecurityPolicy: string = DIRECTIVES.map((parts) => parts.join(' ')).join('; ')

export interface SecurityHeader {
  readonly key: string
  readonly value: string
}

export const securityHeaders: readonly SecurityHeader[] = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
]
