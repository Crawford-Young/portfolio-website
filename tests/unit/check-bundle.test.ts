import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const SCRIPT = join(process.cwd(), 'scripts/check-bundle.mjs')
// A minified framer-motion copy keeps motion-dom's transform alias table.
const FRAMER_CHUNK = 'let H={x:"translateX",transformPerspective:"perspective"};'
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
  it('passes when no chunk carries framer-motion', () => {
    chunk('b.js', OTHER_CHUNK)
    expect(run().status).toBe(0)
  })

  it('fails and names every chunk that carries framer-motion', () => {
    chunk('a.js', FRAMER_CHUNK)
    mkdirSync(join(chunks, 'app'))
    chunk('app/b.js', FRAMER_CHUNK)
    const { status, output } = run()
    expect(status).toBe(1)
    expect(output).toContain('a.js')
    expect(output).toContain(join('app', 'b.js'))
  })

  it('fails on a directory without chunks, since the check would be blind', () => {
    const { status, output } = run()
    expect(status).toBe(1)
    expect(output).toContain('no .js files')
  })

  it('ignores non-JavaScript files such as source maps', () => {
    chunk('b.js', OTHER_CHUNK)
    chunk('a.js.map', FRAMER_CHUNK)
    expect(run().status).toBe(0)
  })

  it('still recognises the framer-motion version that @crawfordyoung/ui would bring in', () => {
    const fromUi = createRequire(realpathSync('node_modules/@crawfordyoung/ui/package.json'))
    const fromFramer = createRequire(fromUi.resolve('framer-motion'))
    chunk('motion-dom.js', readFileSync(fromFramer.resolve('motion-dom'), 'utf8'))
    const { status, output } = run()
    expect(status).toBe(1)
    expect(output).toContain('motion-dom.js')
  })
})
