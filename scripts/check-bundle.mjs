// Run after `next build`: fails unless exactly one client chunk carries framer-motion.
// @crawfordyoung/ui declares an open `framer-motion >=12` peer, so a re-resolution (Dependabot,
// a ui bump) can pull in a second framer-motion copy next to motion's and ship it as an extra
// ~137 KB chunk with nothing else failing. `transformPerspective` is a transform-prop name in
// motion-dom, which every framer-motion version pins exactly, so each framer-motion copy brings
// its own; it survives minification as a string literal. Two copies bundled into ONE chunk would
// pass, so this guards the separate-chunk case only. Zero matches fails too: it means the
// fingerprint went stale and this check is blind, so update or remove it.
// Usage: node scripts/check-bundle.mjs [chunks dir, default .next/static/chunks]
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FINGERPRINT = 'transformPerspective'
const EXPECTED_CHUNKS = 1

const dir = process.argv[2] ?? '.next/static/chunks'
const matches = readdirSync(dir, { recursive: true })
  .filter((file) => file.endsWith('.js'))
  .filter((file) => readFileSync(join(dir, file), 'utf8').includes(FINGERPRINT))
  .sort()

if (matches.length !== EXPECTED_CHUNKS) {
  console.error(
    `check-bundle: expected ${EXPECTED_CHUNKS} chunk with the framer-motion fingerprint ` +
      `"${FINGERPRINT}" in ${dir}, found ${matches.length}:\n` +
      matches.map((file) => `  ${file}`).join('\n')
  )
  process.exit(1)
}
console.log(`check-bundle: one framer-motion chunk (${matches[0]})`)
