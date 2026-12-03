import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { compile } from '@mdx-js/mdx'
import { describe, it, expect } from 'vitest'
import { projects } from '@/data/projects'
import { collections, STORY, writingSlugs } from '@/data/writing'
import {
  ABOUT_MIN_WORDS,
  COLLECTION_MIN_WORDS,
  countWords,
  HUB_INTRO_MIN_WORDS,
  HUB_INTROS,
  PROJECT_MIN_WORDS,
  readAboutSource,
  readContentSource,
  readHubIntroSource,
  STORY_MIN_WORDS,
  stripOwnerPlaceholders,
} from '@/lib/writing-content'

describe('countWords', () => {
  it('counts prose words, not markup', () => {
    expect(countWords('# Title\n\nTwo words [link text](/writing/x) *here*.')).toBe(6)
  })

  it('counts poem lines inside a Poem template literal, not the braces', () => {
    expect(countWords('<Poem>{`one line\ntwo more`}</Poem>')).toBe(4)
  })
})

describe('floors', () => {
  it('are the plan constants', () => {
    expect(COLLECTION_MIN_WORDS).toBe(400)
    expect(STORY_MIN_WORDS).toBe(800)
    expect(PROJECT_MIN_WORDS).toBe(300)
    expect(HUB_INTRO_MIN_WORDS).toBe(120)
  })
})

describe('readContentSource', () => {
  it('throws for a missing source file', () => {
    expect(() => readContentSource('writing', 'not-a-real-slug')).toThrow()
  })
})

describe('writing content files', () => {
  it('every writing slug has a source file that compiles as MDX', async () => {
    for (const slug of writingSlugs()) {
      await expect(compile(readContentSource('writing', slug)), slug).resolves.toBeDefined()
    }
  })

  it('every collection page carries its poem anchors', () => {
    for (const collection of collections) {
      const source = readContentSource('writing', collection.slug)
      for (const poem of collection.poems) {
        expect(source, `${collection.slug}#${poem.anchor}`).toContain(`id="${poem.anchor}"`)
      }
    }
  })

  it('every collection meets the word floor', () => {
    for (const collection of collections) {
      const words = countWords(readContentSource('writing', collection.slug))
      expect(words, collection.slug).toBeGreaterThanOrEqual(COLLECTION_MIN_WORDS)
    }
  })

  it('the story meets its floor', () => {
    const words = countWords(readContentSource('writing', STORY.slug))
    expect(words).toBeGreaterThanOrEqual(STORY_MIN_WORDS)
  })

  it('the paradise falls collection links to the carsickyak cover', () => {
    expect(readContentSource('writing', 'you-cant-halfway-jump')).toContain(
      'https://carsickyak.crawfordyoung.dev'
    )
  })

  it('no orphan writing files outside the registry', () => {
    const files = readdirSync(join(process.cwd(), 'src', 'content', 'writing'))
    const slugs = new Set(writingSlugs())
    for (const file of files) {
      expect(slugs.has(file.replace(/\.mdx$/, '')), file).toBe(true)
    }
  })
})

describe('about page content', () => {
  it('compiles as MDX and meets the word floor', async () => {
    const source = readAboutSource()
    await expect(compile(source)).resolves.toBeDefined()
    expect(countWords(source)).toBeGreaterThanOrEqual(ABOUT_MIN_WORDS)
  })
})

describe('project write-ups', () => {
  it('every project has a write-up that compiles and meets the floor', async () => {
    for (const project of projects) {
      const source = readContentSource('projects', project.slug)
      await expect(compile(source), project.slug).resolves.toBeDefined()
      expect(countWords(source), project.slug).toBeGreaterThanOrEqual(PROJECT_MIN_WORDS)
    }
  })

  it('no orphan project write-ups', () => {
    const files = readdirSync(join(process.cwd(), 'src', 'content', 'projects'))
    const slugs = new Set(projects.map((p) => p.slug))
    for (const file of files) {
      expect(slugs.has(file.replace(/\.mdx$/, '')), file).toBe(true)
    }
  })
})

describe('stripOwnerPlaceholders', () => {
  it('drops owner placeholders so they never count toward a floor', () => {
    expect(countWords(stripOwnerPlaceholders('Two words [OWNER: a long question here?].'))).toBe(2)
  })

  it('leaves link text in place', () => {
    expect(stripOwnerPlaceholders('[link text](/writing)')).toBe('[link text](/writing)')
  })
})

describe('owner placeholders', () => {
  // Drafts may carry [OWNER: question] markers while the owner edits. They render word for
  // word, so none may reach main: this fails CI until every marker is answered or cut.
  it('none remain anywhere in src/content', () => {
    const files = readdirSync(join(process.cwd(), 'src', 'content'), {
      recursive: true,
      encoding: 'utf8',
    }).filter((file) => file.endsWith('.mdx'))
    expect(files.length).toBeGreaterThan(0)
    const flagged = files.filter((file) =>
      /\[OWNER:/i.test(readFileSync(join(process.cwd(), 'src', 'content', file), 'utf8'))
    )
    expect(flagged).toEqual([])
  })
})

describe('hub intros', () => {
  it('cover the projects, writing and hobbies hubs', () => {
    expect(HUB_INTROS).toEqual(['projects', 'writing', 'hobbies'])
  })

  it('every hub intro compiles and meets the floor without its owner placeholders', async () => {
    for (const hub of HUB_INTROS) {
      const source = readHubIntroSource(hub)
      await expect(compile(source), hub).resolves.toBeDefined()
      expect(countWords(stripOwnerPlaceholders(source)), hub).toBeGreaterThanOrEqual(
        HUB_INTRO_MIN_WORDS
      )
    }
  })

  it('every hub page imports its intro statically', () => {
    for (const hub of HUB_INTROS) {
      const page = readFileSync(join(process.cwd(), 'src', 'app', hub, 'page.tsx'), 'utf8')
      expect(page, hub).toContain(`from '@/content/hubs/${hub}.mdx'`)
    }
  })

  it('no orphan hub intro files', () => {
    const files = readdirSync(join(process.cwd(), 'src', 'content', 'hubs'))
    const hubs = new Set<string>(HUB_INTROS)
    for (const file of files) {
      expect(hubs.has(file.replace(/\.mdx$/, '')), file).toBe(true)
    }
  })
})
