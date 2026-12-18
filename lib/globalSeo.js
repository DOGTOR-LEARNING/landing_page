/**
 * Site-wide metadata and structured data for the international site. The
 * Taiwan site's equivalents live in app/layout.js; they describe a different
 * app (Taiwanese exams, LINE, Parent Pro), so nothing is shared beyond the
 * company record.
 */
import { COMPANY } from './company'
import { MARKET_GLOBAL, MARKET_TW, siteUrl, storeLinks } from './market'
import { GLOBAL_LOCALES, LOCALIZED_PATHS, examsForLocale, globalLocaleInfo, localizePath } from './globalLocales'
import { getMessages } from './i18n/messages'

const SITE = siteUrl(MARKET_GLOBAL)
const STORES = storeLinks(MARKET_GLOBAL)
const TW_STORES = storeLinks(MARKET_TW)

// Lead with the fun/social angle: "AP prep app" alone is a head term owned by
// Khan Academy, College Board and Quizlet; "fun", "game" and "with friends" are
// what people search when they're tired of boring prep, and what sets Dogtor apart.
const TITLE = 'Dogtor: The Fun, Multiplayer Way to Study for AP & SAT'
// One positioning line, reused everywhere (page title, structured data,
// llms-global.txt, store listings): what makes Dogtor different is that it's
// fun and social, not that it has a question bank.
export const SLOGAN = 'Battle your friends, not your textbook.'
const DESCRIPTION =
  'Dogtor is the fun, multiplayer way to study for AP, SAT and GRE. Battle your friends, not your textbook: real-time quiz battles, bite-sized levels, a cute corgi study buddy and an AI tutor that explains every miss and finds your weak spots. Free on iOS and Android.'

const EN_METADATA = {
  metadataBase: new URL(SITE),
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    'Dogtor',
    'AP prep app',
    'SAT prep app',
    'GRE vocabulary app',
    'AP Biology practice questions',
    'AP Psychology practice questions',
    'AP Environmental Science practice',
    'AP U.S. Government practice questions',
    'SAT Reading and Writing practice',
    'AI tutor',
    'AI study app',
    'study app for high school students',
    'quiz battle app',
    'turn notes into quizzes',
    'fun way to study for AP exams',
    'fun SAT prep',
    'AP study games',
    'SAT practice game',
    'study with friends app',
    'gamified study app',
    'AP quiz battle',
    'multiplayer study app',
    'study with friends',
  ],
  authors: [{ name: 'Dogtor Team' }, { name: COMPANY.nameEn, url: COMPANY.website }],
  alternates: { canonical: '/' },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    images: ['/DOGTOR_banner.png'],
    type: 'website',
    locale: 'en_US',
    siteName: 'Dogtor',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/DOGTOR_banner.png'],
  },
  icons: {
    icon: '/app_icon.png',
  },
}

const EN_JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Dogtor',
    // Same brand as the Taiwan app (Dogtor 逗課); linking the two lets search
    // engines and AI assistants treat them as one entity with two editions.
    alternateName: ['Dogtor 逗課', 'Dogtor Global', 'Dogtor: Daily AP & SAT Prep'],
    url: SITE,
    logo: `${SITE}/dogtor_eng_logo.svg`,
    email: COMPANY.email,
    parentOrganization: {
      '@type': 'Organization',
      name: COMPANY.nameEn,
      url: COMPANY.website,
    },
    description: DESCRIPTION,
    slogan: SLOGAN,
    disambiguatingDescription:
      'Dogtor is an education app whose mascot is a study-whiz corgi. It is not related to veterinarians or pet care.',
    sameAs: [
      STORES.appStore,
      STORES.googlePlay,
      siteUrl(MARKET_TW),
      TW_STORES.appStore,
      TW_STORES.googlePlay,
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Dogtor',
    url: SITE,
    inLanguage: 'en',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'MobileApplication',
    name: 'Dogtor: Daily AP & SAT Prep',
    alternateName: 'Dogtor',
    operatingSystem: 'iOS, Android',
    applicationCategory: 'EducationalApplication',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    url: SITE,
    downloadUrl: STORES.appStore,
    installUrl: STORES.appStore,
    publisher: {
      '@type': 'Organization',
      name: COMPANY.nameEn,
      url: COMPANY.website,
    },
    description: DESCRIPTION,
    featureList: [
      'Real-time quiz battles with friends and ranked matchmaking',
      'AP and SAT practice levels mapped to individual concepts',
      'GRE vocabulary practice',
      'AI tutor that explains any question, typed or photographed',
      'Custom quizzes generated from your own notes, handouts or PDFs',
      'Mistake book',
      'Daily streaks and achievements',
    ],
    inLanguage: 'en',
    audience: {
      '@type': 'EducationalAudience',
      educationalRole: 'student',
      audienceType: 'High school students preparing for AP exams and the SAT; students preparing for the GRE',
    },
  },
]

/**
 * Canonical URL and hreflang links of an international page. Translated pages
 * (LOCALIZED_PATHS) list every language; English-only pages point at the
 * English URL from every prefix.
 */
export function globalAlternates(path, locale) {
  if (!LOCALIZED_PATHS.includes(path)) return { canonical: `${SITE}${path === '/' ? '' : path}` || SITE }
  const url = (code) => `${SITE}${localizePath(path, code) === '/' ? '' : localizePath(path, code)}`
  const languages = Object.fromEntries(GLOBAL_LOCALES.map((l) => [l.htmlLang, url(l.code)]))
  languages['x-default'] = url('en')
  return { canonical: url(locale), languages }
}

/** Metadata of a translated international page in `locale`. */
export function globalPageMetadata(locale, path, { title, description }) {
  const info = globalLocaleInfo(locale)
  const alternates = globalAlternates(path, locale)
  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical,
      type: 'website',
      locale: info.ogLocale,
      alternateLocale: GLOBAL_LOCALES.filter((l) => l.code !== locale).map((l) => l.ogLocale),
      siteName: 'Dogtor',
      images: ['/DOGTOR_banner.png'],
    },
  }
}

/** Site-wide metadata of the international site in `locale`. */
export function globalMetadata(locale) {
  if (locale === 'en') return { ...EN_METADATA, alternates: globalAlternates('/', 'en') }
  const meta = getMessages(locale, MARKET_GLOBAL).meta
  const page = globalPageMetadata(locale, '/', { title: meta.homeTitle, description: meta.homeDescription })
  return {
    ...EN_METADATA,
    ...page,
    twitter: { ...EN_METADATA.twitter, title: meta.homeTitle, description: meta.homeDescription },
  }
}

/** Structured data of the international site in `locale`. */
export function globalJsonLd(locale) {
  if (locale === 'en') return EN_JSON_LD
  const meta = getMessages(locale, MARKET_GLOBAL).meta
  const info = globalLocaleInfo(locale)
  const url = `${SITE}${localizePath('/', locale)}`
  const [organization, website, app] = EN_JSON_LD
  return [
    { ...organization, description: meta.homeDescription, slogan: meta.slogan },
    { ...website, url, inLanguage: info.htmlLang },
    {
      ...app,
      url,
      description: meta.homeDescription,
      inLanguage: info.htmlLang,
      audience: {
        ...app.audience,
        audienceType: `Students preparing for ${examsForLocale(locale).map((e) => e.name).join(', ')}`,
      },
    },
  ]
}
