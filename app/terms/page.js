import { headers } from 'next/headers'
import Header from '@/components/Header'
import EnglishOnlyNotice from '@/components/EnglishOnlyNotice'
import Footer from '@/components/Footer'
import LegalContent from '@/components/LegalContent'
import { getLegalMessages } from '@/lib/i18n/legalMessages'
import { MARKET_GLOBAL, normalizeMarket } from '@/lib/market'
import styles from '../legal.module.css'

const GLOBAL_METADATA = {
  title: 'Terms of Service - Dogtor',
  description: 'The terms of use for the Dogtor app.',
  // 根 layout 的 canonical 是 '/'，不覆寫的話這頁會被當成首頁的重複頁。
  alternates: { canonical: '/terms' },
}

export async function generateMetadata() {
  const h = await headers()
  return normalizeMarket(h.get('x-app-market')) === MARKET_GLOBAL ? GLOBAL_METADATA : TW_METADATA
}

const TW_METADATA = {
  title: '服務條款 - Dogtor 逗課',
  description: 'Dogtor 逗課 App 的使用條款和服務協議。',
}

export default async function Terms() {
  const h = await headers()
  const locale = h.get('x-locale') || 'zh-TW'
  const legal = getLegalMessages(locale, normalizeMarket(h.get('x-app-market')))
  const page = legal.terms

  return (
    <>
      <Header />
      <main className={styles.main}>
        <EnglishOnlyNotice />
        <div className="container">
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>{page.pageTitle}</h1>
            <p className={styles.updateDate}>{page.updateDate}</p>
          </div>

          <div className={styles.content}>
            <LegalContent sections={page.sections} locale={normalizeMarket(h.get('x-app-market')) === MARKET_GLOBAL ? 'en' : locale} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
