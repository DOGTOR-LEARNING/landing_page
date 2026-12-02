'use client'

import { useEffect, useState } from 'react'
import { trackDownloadClick } from '@/lib/analytics'
import { storeLinks } from '@/lib/market'
import { detectPlatform } from '@/lib/platform'
import { useMarket } from './LocaleProvider'

/**
 * One "get the app" link that sends each device to its own store: iPhone to
 * the App Store, Android to Google Play. Desktops (and the server render,
 * before the platform is known) go to /download, which shows both stores.
 */
export default function GetAppLink({ location, className, children, onClick }) {
  const market = useMarket()
  const stores = storeLinks(market)
  const [platform, setPlatform] = useState(null)

  useEffect(() => {
    setPlatform(detectPlatform())
  }, [])

  const store = platform === 'ios' ? 'app_store' : platform === 'android' ? 'google_play' : null
  const href = store === 'app_store' ? stores.appStore : store === 'google_play' ? stores.googlePlay : `/download?from=${location}`

  return (
    <a
      href={href}
      className={className}
      {...(store ? { target: '_blank', rel: 'noreferrer' } : {})}
      onClick={() => {
        trackDownloadClick(store || 'download_page', location)
        onClick?.()
      }}
    >
      {children}
    </a>
  )
}
