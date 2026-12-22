// 'web' also holds apps and tools; the section headings live in src/data/projects.ts
export type ProjectCategory = 'web' | 'games'

export interface Screenshot {
  readonly src: string // public-dir path, e.g. '/screenshots/cybond.png'
  readonly width: number // intrinsic size of the file, checked by tests/e2e/image-sizes.spec.ts
  readonly height: number
  readonly alt: string
  readonly caption?: string // shown under the picture on the project page
}

export type Project = {
  slug: string
  category: ProjectCategory
  title: string
  description: string
  tech: string[]
  url?: string
  repo?: string
  npm?: string
  inProgress?: boolean // unfinished: shows an "In progress" badge
  flagship?: boolean
  pitch?: string // marketing pitch shown in flagship/featured contexts
  ctaLabel?: string // primary CTA text, e.g. 'Try it live'
  screenshot?: Screenshot
}

export type WorkExperience = {
  id: string
  company: string
  role: string
  period: string
  location: string
  type: string
  bullets?: string[]
  stats?: { label: string; value: number; suffix: string }[]
}

export type Education = {
  id: string
  institution: string
  degree: string
  period: string
  achievements?: string[]
  activities?: string[]
}

export type HobbyDetail = {
  id: string
  icon: string // Lucide icon name (PascalCase), resolved to a component at render time
  label: string // always-visible card text
  detail?: string // expanded body text — omit for link-only cards
  href?: string // when present the card is a link, not an expander
}

export type Hobby = {
  id: string
  title: string
  description: string
  accentColor: string
  photo: string // public-dir path, e.g. '/outdoors.jpeg'
  details: HobbyDetail[]
}
