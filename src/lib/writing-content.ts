import { readFileSync } from 'node:fs'
import { join } from 'node:path'

export const COLLECTION_MIN_WORDS = 400
export const STORY_MIN_WORDS = 800
export const PROJECT_MIN_WORDS = 300
export const ABOUT_MIN_WORDS = 350
export const HUB_INTRO_MIN_WORDS = 120

export const HUB_INTROS = ['projects', 'writing', 'hobbies'] as const
export type HubIntro = (typeof HUB_INTROS)[number]

// Draft intros may carry `[OWNER: question]` placeholders for facts the repo doesn't hold;
// they are questions to the owner, not content, so they never count toward a floor.
const OWNER_PLACEHOLDER = /\[OWNER:[^\]]*\]/gi

const CONTENT_DIR = join(process.cwd(), 'src', 'content')

export function readContentSource(dir: 'writing' | 'projects', slug: string): string {
  return readFileSync(join(CONTENT_DIR, dir, `${slug}.mdx`), 'utf8')
}

export function readAboutSource(): string {
  return readFileSync(join(CONTENT_DIR, 'about.mdx'), 'utf8')
}

export function readHubIntroSource(hub: HubIntro): string {
  return readFileSync(join(CONTENT_DIR, 'hubs', `${hub}.mdx`), 'utf8')
}

export function stripOwnerPlaceholders(mdx: string): string {
  return mdx.replace(OWNER_PLACEHOLDER, ' ')
}

// Ported from instrumenttuner src/lib/guide-content.ts (adsense-w2), with `{}` added to the
// strip class so Poem template-literal braces don't count as tokens.
export function countWords(mdx: string): number {
  const stripped = mdx
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*_>`|~{}]/g, ' ')
  return stripped.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length
}
