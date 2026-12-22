// Run after `next build`: fails unless the client chunks carry exactly one copy of framer-motion.
// @crawfordyoung/ui declares an open `framer-motion >=12` peer, so a re-resolution (Dependabot,
// a ui bump) can pull in a second framer-motion copy next to motion's and ship it as an extra
// ~137 KB with nothing else failing. The fingerprint is an entry of the transform alias table in
// motion-dom (`transformPerspective: "perspective"`). Every framer-motion version pins motion-dom
// exactly, so each copy brings one table, and the entry survives minification. The bare prop name
// won't do: since motion 15 the on-demand layout chunk mentions it too. Occurrences are counted,
// not chunks, so two copies bundled into one chunk fail as well. Zero matches fails too: it means
// the fingerprint went stale and this check is blind, so update or remove it.
// Usage: node scripts/check-bundle.mjs [chunks dir, default .next/static/chunks]
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FINGERPRINT = /transformPerspective:\s*["'`]perspective["'`]/g
const EXPECTED_COPIES = 1

const dir = process.argv[2] ?? '.next/static/chunks'
const matches = readdirSync(dir, { recursive: true })
  .filter((file) => file.endsWith('.js'))
  .flatMap((file) =>
    (readFileSync(join(dir, file), 'utf8').match(FINGERPRINT) ?? []).map(() => file)
  )
  .sort()

if (matches.length !== EXPECTED_COPIES) {
  console.error(
    `check-bundle: expected ${EXPECTED_COPIES} framer-motion copy (fingerprint ${FINGERPRINT}) ` +
      `in ${dir}, found ${matches.length}:\n` +
      matches.map((file) => `  ${file}`).join('\n')
  )
  process.exit(1)
}
console.log(`check-bundle: one framer-motion copy (${matches[0]})`)
