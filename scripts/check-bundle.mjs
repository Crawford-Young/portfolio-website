// Run after `next build`: fails when framer-motion ships to the browser. This site animates with
// CSS, but @crawfordyoung/ui has a `framer-motion >=12` peer and a few components that import it,
// so using one of them (or a ui bump) would add ~137 KB with nothing else failing.
// The fingerprint is an entry of the transform alias table in motion-dom
// (`transformPerspective: "perspective"`), which survives minification. A renamed entry would
// leave this check blind, so tests/unit/check-bundle.test.ts looks for it in the installed copy.
// Usage: node scripts/check-bundle.mjs [chunks dir, default .next/static/chunks]
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const FINGERPRINT = /transformPerspective:\s*["'`]perspective["'`]/

const dir = process.argv[2] ?? '.next/static/chunks'
const chunks = readdirSync(dir, { recursive: true }).filter((file) => file.endsWith('.js'))
if (chunks.length === 0) {
  console.error(`check-bundle: no .js files in ${dir}`)
  process.exit(1)
}

const carriers = chunks
  .filter((file) => FINGERPRINT.test(readFileSync(join(dir, file), 'utf8')))
  .sort()
if (carriers.length > 0) {
  console.error(
    `check-bundle: framer-motion (fingerprint ${FINGERPRINT}) ships in ${dir}:\n` +
      carriers.map((file) => `  ${file}`).join('\n')
  )
  process.exit(1)
}
console.log(`check-bundle: no framer-motion in ${chunks.length} chunks`)
