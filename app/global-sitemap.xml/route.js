import { GLOBAL_PATHS, MARKET_GLOBAL, siteUrl } from '@/lib/market'
import { getAllGlobalArticles } from '@/lib/globalArticles'
import { getGuideImage } from '@/lib/guideImages'
import { AP_CALCULATORS, CALCULATOR_BASE_PATH } from '@/lib/apScoreCalculators'
import { GLOBAL_LOCALES, LOCALIZED_PATHS, localizePath } from '@/lib/globalLocales'

/**
 * Sitemap of the international host. next.config.js rewrites
 * global.superb-tutor.com/sitemap.xml here; app/sitemap.js stays the Taiwan
 * site's, whose pages this host does not serve.
 */
// /download is noindex (it just bounces to the right store) and /invite is a
// personal link; listing noindex pages here sends Search Console conflicting signals.
const NOT_INDEXED = new Set(['/invite', '/download'])
// Last real content change per page; bump when a page's content changes so
// Search Console re-crawls it after the sitemap is resubmitted.
const LAST_MODIFIED = {
  '/': '2026-12-22',
  '/about': '2026-12-18',
  '/reviews': '2026-12-22',
  '/faq': '2026-12-18',
  '/technology': '2026-12-18',
  '/support': '2026-12-18',
}
const PRIORITY = { '/': 1, '/guide': 0.8, '/faq': 0.8, '/about': 0.7, '/reviews': 0.7, '/technology': 0.7, '/support': 0.6, '/ap-score-calculator': 0.9 }

export function GET() {
  const base = siteUrl(MARKET_GLOBAL)
  const localizedUrl = (path, code) => {
    const p = localizePath(path, code)
    return `${base}${p === '/' ? '' : p}` || base
  }
  // Translated pages: one <url> per language, each listing all of them.
  const alternatesFor = (path) =>
    [
      ...GLOBAL_LOCALES.map((l) => `<xhtml:link rel="alternate" hreflang="${l.htmlLang}" href="${localizedUrl(path, l.code)}"/>`),
      `<xhtml:link rel="alternate" hreflang="x-default" href="${localizedUrl(path, 'en')}"/>`,
    ].join('')
  const pageUrls = GLOBAL_PATHS.filter((path) => !NOT_INDEXED.has(path))
    .flatMap((path) => {
      const priority = PRIORITY[path] ?? 0.3
      const lastmod = LAST_MODIFIED[path] ? `<lastmod>${LAST_MODIFIED[path]}</lastmod>` : ''
      if (!LOCALIZED_PATHS.includes(path)) {
        return [`  <url><loc>${base}${path}</loc>${lastmod}<priority>${priority}</priority></url>`]
      }
      const alternates = alternatesFor(path)
      return GLOBAL_LOCALES.map(
        (l) => `  <url><loc>${localizedUrl(path, l.code)}</loc>${lastmod}<priority>${priority}</priority>${alternates}</url>`
      )
    })
  const articleUrls = getAllGlobalArticles().map((a) => {
    const image = a.coverImage ? `<image:image><image:loc>${getGuideImage(a, base).url}</image:loc></image:image>` : ''
    return `  <url><loc>${base}/guide/${a.slug}</loc><lastmod>${a.updateDate || a.publishDate}</lastmod><priority>${a.priority ?? 0.6}</priority>${image}</url>`
  })
  const calculatorUrls = AP_CALCULATORS.map(
    (c) => `  <url><loc>${base}${CALCULATOR_BASE_PATH}/${c.slug}</loc><priority>0.9</priority></url>`
  )
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${[...pageUrls, ...calculatorUrls, ...articleUrls].join('\n')}\n</urlset>\n`
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
