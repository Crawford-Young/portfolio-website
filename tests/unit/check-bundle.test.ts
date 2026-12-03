import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const SCRIPT = join(process.cwd(), 'scripts/check-bundle.mjs')
// A minified framer-motion chunk keeps its transform-prop names as string literals.
const FRAMER_CHUNK = 'var t=["transformPerspective","x","y","z"];'
const OTHER_CHUNK = 'var e=1;'

interface RunResult {
  readonly status: number | null
  readonly output: string
}

let chunks: string

function chunk(name: string, body: string): void {
  writeFileSync(join(chunks, name), body)
}

function run(dir: string = chunks): RunResult {
  const result = spawnSync(process.execPath, [SCRIPT, dir], { encoding: 'utf8' })
  return { status: result.status, output: result.stdout + result.stderr }
}

beforeEach(() => {
  chunks = mkdtempSync(join(tmpdir(), 'check-bundle-'))
})

afterEach(() => {
  rmSync(chunks, { recursive: true, force: true })
})

describe('scripts/check-bundle.mjs', () => {
  it('passes when exactly one chunk carries framer-motion', () => {
    chunk('a.js', FRAMER_CHUNK)
    chunk('b.js', OTHER_CHUNK)
    expect(run().status).toBe(0)
  })

  it('fails and names both chunks when framer-motion ships twice', () => {
    chunk('a.js', FRAMER_CHUNK)
    mkdirSync(join(chunks, 'app'))
    chunk('app/b.js', FRAMER_CHUNK)
    const { status, output } = run()
    expect(status).toBe(1)
    expect(output).toContain('a.js')
    expect(output).toContain(join('app', 'b.js'))
  })

  it('fails when no chunk carries the fingerprint, since the check would be blind', () => {
    chunk('b.js', OTHER_CHUNK)
    const { status, output } = run()
    expect(status).toBe(1)
    expect(output).toContain('transformPerspective')
  })

  it('ignores non-JavaScript files such as source maps', () => {
    chunk('a.js', FRAMER_CHUNK)
    chunk('a.js.map', FRAMER_CHUNK)
    expect(run().status).toBe(0)
  })
})
