/**
 * Copy for the international site (global.superb-tutor.com), one JSON file
 * per language (see lib/globalLocales.js).
 *
 * en.json is the source; it is merged over the Taiwan site's English
 * translation (messages.en), so it only holds what differs from it. That
 * translation describes the Taiwan app (Basic Competency Test, LINE, Parent
 * Pro); the international app prepares students for AP exams, the SAT and the
 * GRE and has no parent plan, so every section that mentions those is
 * rewritten in en.json. Every other language file has the same keys as
 * en.json (plus `technology`, the AI technology page) and is merged over the
 * English, so a missing string falls back to English.
 *
 * Facts about the app (subjects, limits, prices) must match the en product
 * document in the app repo: backend/app/prompts/product_info/en.md. When you
 * change en.json, change every language file too:
 * `node scripts/check-global-i18n.mjs` lists the keys that are out of step.
 */
import en from './en.json'
import ko from './ko.json'
import ja from './ja.json'
import hi from './hi.json'
import th from './th.json'
import zhHant from './zh-Hant.json'
import zhHans from './zh-Hans.json'
import { examsForLocale } from '@/lib/globalLocales'

export const GLOBAL_TRANSLATIONS = { en, ko, ja, hi, th, 'zh-Hant': zhHant, 'zh-Hans': zhHans }

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

// Arrays are replaced, not merged: a list of FAQ items or features is one unit.
export function deepMerge(base, override) {
  const out = { ...base }
  for (const [key, value] of Object.entries(override || {})) {
    out[key] = isPlainObject(value) && isPlainObject(base[key]) ? deepMerge(base[key], value) : value
  }
  return out
}

/** The exam badge and subject list come from the language's exams. */
function withExams(messages, locale) {
  const exams = examsForLocale(locale)
  return deepMerge(messages, {
    home: {
      badge: exams.map((e) => e.name).join(' · '),
      subjects: exams.flatMap((e) => e.subjects),
    },
  })
}

const cache = new Map()

/** Copy for the international site in `locale`, over `taiwanEn` (messages.en). */
export function buildGlobalMessages(taiwanEn, locale) {
  if (cache.has(locale)) return cache.get(locale)
  const english = deepMerge(taiwanEn, en)
  const { technology, ...translated } = GLOBAL_TRANSLATIONS[locale] || {}
  const merged = withExams(locale === 'en' ? english : deepMerge(english, translated), locale)
  cache.set(locale, merged)
  return merged
}

/** The AI technology page's translation for `locale`, or null for English. */
export function globalTechnologyTranslation(locale) {
  if (locale === 'en') return null
  return GLOBAL_TRANSLATIONS[locale]?.technology || null
}
