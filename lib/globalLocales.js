/**
 * Languages of the international site (global.superb-tutor.com).
 *
 * English is served at the root (/about); every other language under its own
 * prefix (/ko/about, /zh-hant/about). The middleware strips the prefix and
 * passes the locale on in the x-locale header, so the pages themselves are
 * shared by all languages.
 *
 * Each language also has its own exam list. Today every language offers the
 * same exams (AP, SAT, GRE); when a market gets its own exams (e.g. Korea's
 * CSAT), change that language's `exams` here and the home page, badge and
 * structured data follow.
 */

export const GLOBAL_DEFAULT_LOCALE = 'en'

/** Exams the international app can prepare for, with the subjects it covers. */
export const GLOBAL_EXAMS = {
  ap: {
    name: 'AP',
    subjects: ['AP Biology', 'AP Psychology', 'AP Environmental Science', 'AP U.S. Government and Politics'],
  },
  sat: { name: 'SAT', subjects: ['SAT Reading and Writing'] },
  gre: { name: 'GRE', subjects: ['GRE Vocabulary'] },
}

const DEFAULT_EXAMS = ['ap', 'sat', 'gre']

/**
 * code: locale id, also the x-locale header and the messages file name.
 * prefix: URL prefix ('' for English at the root).
 * label: the language's own name, shown in the language menu.
 * htmlLang / hreflang: BCP 47 tag for <html lang> and hreflang.
 * ogLocale: Open Graph locale.
 * exams: keys of GLOBAL_EXAMS offered to students of this language, in order.
 */
export const GLOBAL_LOCALES = [
  { code: 'en', prefix: '', label: 'English', htmlLang: 'en', ogLocale: 'en_US', exams: DEFAULT_EXAMS },
  { code: 'ko', prefix: 'ko', label: '한국어', htmlLang: 'ko', ogLocale: 'ko_KR', exams: DEFAULT_EXAMS },
  { code: 'ja', prefix: 'ja', label: '日本語', htmlLang: 'ja', ogLocale: 'ja_JP', exams: DEFAULT_EXAMS },
  { code: 'hi', prefix: 'hi', label: 'हिन्दी', htmlLang: 'hi', ogLocale: 'hi_IN', exams: DEFAULT_EXAMS },
  { code: 'th', prefix: 'th', label: 'ไทย', htmlLang: 'th', ogLocale: 'th_TH', exams: DEFAULT_EXAMS },
  { code: 'zh-Hant', prefix: 'zh-hant', label: '繁體中文', htmlLang: 'zh-Hant', ogLocale: 'zh_TW', exams: DEFAULT_EXAMS },
  { code: 'zh-Hans', prefix: 'zh-hans', label: '简体中文', htmlLang: 'zh-Hans', ogLocale: 'zh_CN', exams: DEFAULT_EXAMS },
]

const BY_CODE = Object.fromEntries(GLOBAL_LOCALES.map((l) => [l.code, l]))
const BY_PREFIX = Object.fromEntries(GLOBAL_LOCALES.filter((l) => l.prefix).map((l) => [l.prefix, l]))

export function isGlobalLocale(code) {
  return Boolean(BY_CODE[code])
}

export function globalLocaleInfo(code) {
  return BY_CODE[code] || BY_CODE[GLOBAL_DEFAULT_LOCALE]
}

/**
 * Pages translated into every language. The other international pages
 * (guides, AP score calculators, privacy, terms) are English only: they are
 * still served under a language prefix, with the site chrome translated, but
 * their canonical URL is the English one.
 */
export const LOCALIZED_PATHS = ['/', '/about', '/reviews', '/faq', '/support', '/technology']

/**
 * Pages that are never prefixed: /invite is claimed by the app's universal
 * links on its exact path, and /download only bounces to a store. They pick
 * the visitor's language from the cookie or browser instead.
 */
export const UNPREFIXED_PATHS = ['/invite', '/download']

export function isUnprefixedPath(pathname) {
  return UNPREFIXED_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

/** Splits '/ko/about' into { locale: 'ko', pathname: '/about' }. */
export function splitLocalePath(pathname) {
  const match = pathname.match(/^\/([^/]+)(\/.*)?$/)
  const info = match && BY_PREFIX[match[1].toLowerCase()]
  if (!info) return { locale: null, pathname }
  return { locale: info.code, pathname: match[2] || '/' }
}

/** '/about' in Korean → '/ko/about'. Leaves external links and anchors alone. */
export function localizePath(path, locale) {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path
  const info = globalLocaleInfo(locale)
  if (!info.prefix) return path
  const [pathname] = path.split(/[?#]/)
  if (isUnprefixedPath(pathname)) return path
  return path === '/' ? `/${info.prefix}` : `/${info.prefix}${path}`
}

/** Exams offered to students of a language, with their subjects. */
export function examsForLocale(locale) {
  return globalLocaleInfo(locale).exams.map((key) => ({ key, ...GLOBAL_EXAMS[key] }))
}

/** Picks a supported language from an Accept-Language header, or null. */
export function localeFromAcceptLanguage(header) {
  if (!header) return null
  const tags = header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.trim().split(';')
      const q = params.find((p) => p.trim().startsWith('q='))
      return { tag: tag.toLowerCase(), q: q ? parseFloat(q.split('=')[1]) || 0 : 1 }
    })
    .filter((t) => t.tag)
    .sort((a, b) => b.q - a.q)
  for (const { tag } of tags) {
    const locale = matchLocaleTag(tag)
    if (locale) return locale
  }
  return null
}

function matchLocaleTag(tag) {
  if (tag.startsWith('zh')) {
    // zh-TW, zh-HK, zh-MO and zh-Hant read Traditional characters.
    return /hant|tw|hk|mo/.test(tag) ? 'zh-Hant' : 'zh-Hans'
  }
  const base = tag.split('-')[0]
  return BY_CODE[base] ? base : null
}
