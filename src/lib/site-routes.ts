import type { MetadataRoute } from 'next'
import { projects } from '@/data/projects'
import { writingPath, writingSlugs } from '@/data/writing'

export const SITE_URL = 'https://crawfordyoung.dev'

export const STATIC_ROUTES: readonly string[] = [
  '/',
  '/projects',
  '/experience',
  '/hobbies',
  '/writing',
  '/about',
  '/privacy',
  '/contact',
]

export function siteRoutes(): readonly string[] {
  return [
    ...STATIC_ROUTES,
    ...projects.map((project) => `/projects/${project.slug}`),
    ...writingSlugs().map((slug) => writingPath(slug)),
  ]
}

// No lastModified: the build date isn't when a page's content changed, and a crawler that
// catches the date being wrong stops trusting it.
export function buildSitemap(): MetadataRoute.Sitemap {
  return siteRoutes().map((route) => ({
    url: route === '/' ? SITE_URL : `${SITE_URL}${route}`,
  }))
}
