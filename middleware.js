import { NextResponse } from 'next/server'
import { isGlobalHost, requestHost } from '@/lib/appHosts'
import { MARKET_GLOBAL, isGlobalPath, siteUrl } from '@/lib/market'
import {
  LOCALIZED_PATHS,
  globalLocaleInfo,
  isGlobalLocale,
  isUnprefixedPath,
  localeFromAcceptLanguage,
  localizePath,
  splitLocalePath,
} from '@/lib/globalLocales'

const COOKIE_NAME = 'dogtor_locale'
// Language picked on the international site (lib/globalLocales.js).
const GLOBAL_COOKIE_NAME = 'dogtor_global_locale'
const ONE_YEAR = 60 * 60 * 24 * 365

// Server-only secret. When ?preview=<token> on /subscribe matches this, the
// middleware flags the request so the subscribe page skips the LINE sign-in
// gate — used to hand the payment provider a reachable checkout URL for review.
const PADDLE_PREVIEW_TOKEN = process.env.PADDLE_PREVIEW_TOKEN

function normalizeLocale(raw) {
  if (!raw) return null
  const v = String(raw).toLowerCase()
  if (v === 'en' || v === 'en-us' || v === 'en-gb') return 'en'
  if (v === 'zh' || v === 'zh-tw' || v === 'zh-hant') return 'zh-TW'
  return null
}

function twLocaleFromAcceptLanguage(headerValue) {
  if (!headerValue) return null
  // e.g. "zh-TW,zh;q=0.9,en;q=0.8"
  const first = headerValue.split(',')[0]?.trim()
  return normalizeLocale(first)
}

export function middleware(request) {
  const url = request.nextUrl
  const globalHost = isGlobalHost(requestHost(request.headers))

  // app/en-guide is only reachable as /guide on the international host (see
  // the rewrite in next.config.js); its own path would duplicate those pages.
  if (url.pathname === '/en-guide' || url.pathname.startsWith('/en-guide/')) {
    const target = globalHost ? url.pathname.replace(/^\/en-guide/, '/guide') : '/'
    return NextResponse.redirect(new URL(target, url), 308)
  }

  // The AP score calculators are for the international site; links to them on
  // the Taiwan host (shared links, old crawls) go to the real pages there.
  if (!globalHost && (url.pathname === '/ap-score-calculator' || url.pathname.startsWith('/ap-score-calculator/'))) {
    return NextResponse.redirect(new URL(url.pathname, siteUrl(MARKET_GLOBAL)), 308)
  }

  // International site: English at the root, other languages under a prefix
  // (/ko/about), which is stripped here so every language shares one page.
  let globalLocale = null
  let rewritePath = null
  if (globalHost) {
    const result = resolveGlobalLocale(request)
    if (result.redirect) return result.redirect
    globalLocale = result.locale
    rewritePath = result.rewritePath
  }

  const langParam = url.searchParams.get('lang')
  const cookieLocale = request.cookies.get(COOKIE_NAME)?.value

  const locale = globalHost
    ? globalLocale
    : normalizeLocale(langParam) ||
    normalizeLocale(cookieLocale) ||
    twLocaleFromAcceptLanguage(request.headers.get('accept-language')) ||
    'zh-TW'

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-admin-workspace', url.pathname === '/admin' || url.pathname.startsWith('/admin/') ? '1' : '0')
  requestHeaders.set('x-locale', locale)
  // 給 app/layout.js 產生 canonical 用（不含 ?lang=、?discount= 等參數）。
  requestHeaders.set('x-pathname', url.pathname)
  // Set here rather than trusted from the client, like x-paddle-preview below.
  requestHeaders.set('x-app-market', globalHost ? 'global' : 'tw')

  // Never trust an inbound x-paddle-preview header; only the middleware may set it.
  requestHeaders.delete('x-paddle-preview')
  if (
    PADDLE_PREVIEW_TOKEN &&
    url.pathname === '/subscribe' &&
    url.searchParams.get('preview') === PADDLE_PREVIEW_TOKEN
  ) {
    requestHeaders.set('x-paddle-preview', '1')
  }

  const response = rewritePath
    ? NextResponse.rewrite(new URL(`${rewritePath}${url.search}`, url), { request: { headers: requestHeaders } })
    : NextResponse.next({ request: { headers: requestHeaders } })

  // Remember the language of a prefixed page, so links without the prefix
  // (English-only guides, shared links) bring the visitor back to it.
  if (globalHost && rewritePath && request.cookies.get(GLOBAL_COOKIE_NAME)?.value !== globalLocale) {
    response.cookies.set(GLOBAL_COOKIE_NAME, globalLocale, { path: '/', maxAge: ONE_YEAR, sameSite: 'lax' })
  }

  // Cloudflare 的測試網址（*.workers.dev）內容和正式站相同，
  // 被收錄會變成重複內容，所以一律 noindex。
  if (requestHost(request.headers).endsWith('.workers.dev')) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
  }

  // Persist locale in cookie when explicitly set via ?lang= param
  if (!globalHost && normalizeLocale(langParam)) {
    response.cookies.set(COOKIE_NAME, locale, {
      path: '/',
      maxAge: ONE_YEAR,
      sameSite: 'lax',
    })
  }

  return response
}

/**
 * Language of an international-site request. Returns { redirect } when the
 * visitor belongs on another URL, otherwise { locale, rewritePath }, where
 * rewritePath is the page without its language prefix (null when there was
 * no prefix).
 */
function resolveGlobalLocale(request) {
  const url = request.nextUrl
  const redirectTo = (pathname) => {
    const target = new URL(url)
    target.pathname = pathname
    return { redirect: NextResponse.redirect(target) }
  }
  const { locale: prefixLocale, pathname } = splitLocalePath(url.pathname)

  // /en/... is the root: English has no prefix.
  if (!prefixLocale && (url.pathname === '/en' || url.pathname.startsWith('/en/'))) {
    return redirectTo(url.pathname.slice(3) || '/')
  }

  // The international site only has the pages in GLOBAL_PATHS; the rest of
  // the site describes the Taiwan app.
  if (!isGlobalPath(pathname)) return redirectTo(prefixLocale ? localizePath('/', prefixLocale) : '/')

  if (prefixLocale) {
    // /invite and /download keep their exact paths (see UNPREFIXED_PATHS).
    if (isUnprefixedPath(pathname)) return redirectTo(pathname)
    // One spelling per language: /ZH-Hant/faq → /zh-hant/faq.
    const canonical = localizePath(pathname, prefixLocale)
    if (canonical !== url.pathname) return redirectTo(canonical)
    return { locale: prefixLocale, rewritePath: pathname }
  }

  const cookie = request.cookies.get(GLOBAL_COOKIE_NAME)?.value
  const picked = isGlobalLocale(cookie) ? cookie : null
  const fromBrowser = localeFromAcceptLanguage(request.headers.get('accept-language'))

  if (isUnprefixedPath(pathname)) return { locale: picked || fromBrowser || 'en', rewritePath: null }

  // A translated page opens in the visitor's language: the one they picked,
  // or on a first visit the browser's. Search engines send neither, so they
  // index the English root. English-only pages follow a picked language only.
  const preferred = LOCALIZED_PATHS.includes(pathname) ? picked || fromBrowser : picked
  if (preferred && globalLocaleInfo(preferred).prefix) return redirectTo(localizePath(pathname, preferred))

  return { locale: 'en', rewritePath: null }
}

export const config = {
  matcher: ['/((?!_next/|ingest/|favicon.ico|robots.txt|sitemap.xml|llms.txt|.*\\..*).*)'],
}
