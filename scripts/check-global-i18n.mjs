/**
 * Checks that every international-site language file (lib/i18n/global/*.json)
 * has the same keys and list lengths as English, so a new string is never
 * silently shown in English. The AI technology page (`technology`) has no
 * English JSON (it lives in lib/i18n/technologyMessages.js), so only its
 * presence is checked.
 *
 *   node scripts/check-global-i18n.mjs
 */
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'lib', 'i18n', 'global')
const read = (name) => JSON.parse(readFileSync(join(dir, name), 'utf8'))
const en = read('en.json')

function compare(a, b, path, errors) {
  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) errors.push(`${path}: list length differs`)
    else a.forEach((x, i) => compare(x, b[i], `${path}[${i}]`, errors))
  } else if (a && typeof a === 'object') {
    if (!b || typeof b !== 'object') return errors.push(`${path}: missing`)
    for (const key of Object.keys(a)) {
      if (!(key in b)) errors.push(`${path}.${key}: missing`)
      else compare(a[key], b[key], `${path}.${key}`, errors)
    }
    for (const key of Object.keys(b)) if (!(key in a)) errors.push(`${path}.${key}: not in English`)
  } else if (typeof b !== 'string') {
    errors.push(`${path}: not a string`)
  } else if (a.includes('{year}') && !b.includes('{year}')) {
    errors.push(`${path}: lost {year}`)
  }
}

let failed = false
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'en.json')) {
  const { technology, ...rest } = read(file)
  const errors = []
  compare(en, rest, file.replace('.json', ''), errors)
  if (!technology) errors.push(`${file}: technology missing`)
  if (errors.length) {
    failed = true
    console.log(`✗ ${file}\n  ${errors.join('\n  ')}`)
  } else {
    console.log(`✓ ${file}`)
  }
}
process.exit(failed ? 1 : 0)
