// Lists every built file in the service worker, so the app works offline after
// the first visit. The cache name changes whenever a file does.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const files = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name !== 'sw.js')
  .map((e) => join(e.parentPath, e.name))
  .sort()

const hash = createHash('sha256')
for (const file of files) hash.update(readFileSync(file))

// Vietnamese and extended-Latin font files are fetched only if ever needed.
const shell = ['/', ...files.map((f) => f.slice('dist'.length).replaceAll('\\', '/'))].filter(
  (url) => !url.includes('vietnamese')
)

const sw = readFileSync('dist/sw.js', 'utf8')
  .replace(/const CACHE_NAME = .*/, `const CACHE_NAME = 'loancheck-${hash.digest('hex').slice(0, 10)}'`)
  .replace(/const APP_SHELL = .*/, `const APP_SHELL = ${JSON.stringify(shell)}`)
writeFileSync('dist/sw.js', sw)
