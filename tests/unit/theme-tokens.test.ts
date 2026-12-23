import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

// Every colour token @crawfordyoung/ui declares must reach Tailwind v4 through the `@theme inline`
// block in globals.css — an unmapped token silently generates no utility, so a library class such
// as `text-success-text` renders unstyled.
const require = createRequire(import.meta.url)
const libraryCss = readFileSync(require.resolve('@crawfordyoung/ui/styles.css'), 'utf8')
const globalsCss = readFileSync(join(process.cwd(), 'src', 'app', 'globals.css'), 'utf8')

const RGB_TRIPLET_TOKEN = /--([a-z0-9-]+):\s*\d+\s+\d+\s+\d+\s*;/g

function libraryColourTokens(): readonly string[] {
  return [...new Set([...libraryCss.matchAll(RGB_TRIPLET_TOKEN)].map((m) => m[1]))]
}

describe('library colour tokens', () => {
  it('finds the token set in the library stylesheet', () => {
    expect(libraryColourTokens()).toEqual(
      expect.arrayContaining(['background', 'accent', 'success-text', 'chart-1'])
    )
  })

  it.each(libraryColourTokens())('maps --%s to a Tailwind colour utility', (token) => {
    expect(globalsCss).toContain(`--color-${token}: rgb(var(--${token}));`)
  })
})

describe('print colours', () => {
  const printCss = globalsCss.slice(globalsCss.indexOf('@media print'))
  const lightCss = libraryCss.slice(0, libraryCss.indexOf('.dark {'))
  const printTokens = [...printCss.matchAll(/--([a-z0-9-]+): (\d+ \d+ \d+);/g)]

  it('sets the text and background colours', () => {
    expect(printTokens.map((m) => m[1])).toEqual(
      expect.arrayContaining(['background', 'foreground', 'muted-foreground', 'accent-text'])
    )
  })

  it.each(printTokens.map((m) => [m[1], m[2]]))(
    "prints --%s in the library's light colour",
    (token, value) => {
      const light = new RegExp(`--${token}:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)\\s*;`).exec(lightCss)
      expect(light?.slice(1).join(' ')).toBe(value)
    }
  )
})
