'use client'

import { useLocale, useMarket, useMessages } from './LocaleProvider'
import { MARKET_GLOBAL } from '@/lib/market'

/**
 * On the international site in another language, tells the reader that this
 * page (guides, AP score calculators, legal pages) has not been translated.
 */
export default function EnglishOnlyNotice() {
  const locale = useLocale()
  const market = useMarket()
  const m = useMessages()
  if (market !== MARKET_GLOBAL || locale === 'en') return null
  return (
    <p
      role="note"
      lang={locale}
      style={{
        margin: '0 auto 1.5rem',
        maxWidth: 'fit-content',
        padding: '0.5rem 1rem',
        borderRadius: 999,
        background: 'rgba(255, 159, 67, 0.16)',
        border: '1px solid rgba(255, 159, 67, 0.35)',
        color: 'var(--accent-orange-light, #ffb26b)',
        fontSize: '0.875rem',
        textAlign: 'center',
      }}
    >
      {m.common.englishOnly}
    </p>
  )
}
