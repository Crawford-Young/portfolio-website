import type { ComponentType } from 'react'

export const projectContent: Readonly<Record<string, () => Promise<{ default: ComponentType }>>> = {
  'component-library': () => import('@/content/projects/component-library.mdx'),
  'portfolio-website': () => import('@/content/projects/portfolio-website.mdx'),
  cybond: () => import('@/content/projects/cybond.mdx'),
  'web-dev-club': () => import('@/content/projects/web-dev-club.mdx'),
  'ai-chess-bot': () => import('@/content/projects/ai-chess-bot.mdx'),
  'instrument-tuner': () => import('@/content/projects/instrument-tuner.mdx'),
  'ai-pacman': () => import('@/content/projects/ai-pacman.mdx'),
  'html-idle-game': () => import('@/content/projects/html-idle-game.mdx'),
  strate: () => import('@/content/projects/strate.mdx'),
  'edge-deck': () => import('@/content/projects/edge-deck.mdx'),
  'carsickyak-site': () => import('@/content/projects/carsickyak-site.mdx'),
  'claude-config': () => import('@/content/projects/claude-config.mdx'),
  'creator-coach': () => import('@/content/projects/creator-coach.mdx'),
  metroduel: () => import('@/content/projects/metroduel.mdx'),
  'what-is-dark': () => import('@/content/projects/what-is-dark.mdx'),
  'dog-eat-dog': () => import('@/content/projects/dog-eat-dog.mdx'),
  'camp-director': () => import('@/content/projects/camp-director.mdx'),
  flatline: () => import('@/content/projects/flatline.mdx'),
}
