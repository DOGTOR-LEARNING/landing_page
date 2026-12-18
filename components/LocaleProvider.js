'use client'

import { createContext, useContext } from 'react'
import { getMessages } from '@/lib/i18n/messages'
import { MARKET_GLOBAL, MARKET_TW } from '@/lib/market'
import { localizePath } from '@/lib/globalLocales'

const LocaleContext = createContext('zh-TW')
const MarketContext = createContext(MARKET_TW)

export function LocaleProvider({ locale, market = MARKET_TW, children }) {
  return (
    <MarketContext.Provider value={market}>
      <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
    </MarketContext.Provider>
  )
}

export function useLocale() {
  return useContext(LocaleContext)
}

/** `tw` or `global`: which app this page describes (see lib/market.js). */
export function useMarket() {
  return useContext(MarketContext)
}

export function useMessages() {
  return getMessages(useLocale(), useMarket())
}

/**
 * Turns a site path into this page's language: '/about' → '/ko/about' on the
 * Korean international site. The Taiwan site switches language by cookie, so
 * its paths are left alone.
 */
export function useLocalePath() {
  const locale = useLocale()
  const market = useMarket()
  return (path) => (market === MARKET_GLOBAL ? localizePath(path, locale) : path)
}
