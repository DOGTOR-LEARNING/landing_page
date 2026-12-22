'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useLocale, useLocalePath, useMarket, useMessages } from './LocaleProvider'
import { MARKET_GLOBAL, MARKET_TW, siteUrl } from '@/lib/market'
import { COMPANY, getCompanyAddress } from '@/lib/company'
import CompanyLink from './CompanyLink'
import GetAppBar from './GetAppBar'
import styles from './Footer.module.css'

export default function Footer() {
  const currentYear = new Date().getFullYear()
  const m = useMessages()
  const locale = useLocale()
  const isGlobal = useMarket() === MARKET_GLOBAL
  const lp = useLocalePath()
  const copyright = m.footer.copyright

  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerContainer}>
          <div className={styles.footerLeft}>
            <Link href={lp('/')} className={styles.footerLogo}>
              <Image
                src="/dogtor_eng_logo.svg"
                alt="Dogtor logo"
                width={120}
                height={28}
                className={styles.footerLogoImg}
              />
              {!isGlobal && (
                <Image
                  src="/dogtor_logo.svg"
                  alt="逗課 logo"
                  width={110}
                  height={28}
                  className={styles.footerLogoImg}
                />
              )}
            </Link>
            <p className={styles.footerCopy}>{typeof copyright === 'function' ? copyright(currentYear) : copyright.replace('{year}', currentYear)}</p>
            <p className={styles.footerContact}>
              {m.footer.contact}{' '}
              <a href="mailto:dogtor@superb-tutor.com">dogtor@superb-tutor.com</a>
            </p>
          </div>

          <div className={styles.footerLinks}>
            <Link href={lp('/technology')}>{m.footer.links.technology}</Link>
            {/* News and the web refund policy (Paddle) belong to the
                Taiwan app; international purchases go through the stores. */}
            <Link href={lp('/reviews')}>{m.reviews.navLabel || m.footer.links.reviews}</Link>
            {!isGlobal && <Link href="/news">{m.footer.links.news}</Link>}
            <Link href={lp('/terms')}>{m.footer.links.terms}</Link>
            <Link href={lp('/privacy')}>{m.footer.links.privacy}</Link>
            {!isGlobal && <Link href="/refund">{m.footer.links.refund}</Link>}
            <Link href={lp('/support')}>{m.footer.links.support}</Link>
            <Link href={lp('/faq')}>{m.footer.links.faq}</Link>
            {/* 兩個市場的網站互相連結，讓搜尋引擎和 AI 知道 Dogtor 有中英兩個版本。 */}
            <a href={siteUrl(isGlobal ? MARKET_TW : MARKET_GLOBAL)} hrefLang={isGlobal ? 'zh-TW' : 'en'}>
              {m.footer.links.otherSite}
            </a>
          </div>
        </div>
        <div className={styles.footerCompany}>
          <p className={styles.footerCompanyName}>
            <CompanyLink className={styles.footerCompanyLink}>
              {isGlobal ? COMPANY.nameEn : `${COMPANY.nameZh} ${COMPANY.nameEn}`}
            </CompanyLink>
          </p>
          <p className={styles.footerCompanyMeta}>
            {m.company.taxIdLabel} {COMPANY.taxId}
            <span className={styles.footerDivider} aria-hidden="true">｜</span>
            {m.company.representativeLabel} {COMPANY.representative}
          </p>
          <p className={styles.footerCompanyMeta}>
            {getCompanyAddress(isGlobal ? 'en' : locale)}
          </p>
        </div>
      </div>
      {isGlobal && m.common.getAppBar && <GetAppBar {...m.common.getAppBar} />}
    </footer>
  )
}
