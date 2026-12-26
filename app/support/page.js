import { headers } from 'next/headers'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { getMessages } from '@/lib/i18n/messages'
import { MARKET_GLOBAL, normalizeMarket } from '@/lib/market'
import { globalPageMetadata } from '@/lib/globalSeo'
import { globalLocaleInfo, localizePath } from '@/lib/globalLocales'
import CompanyInfo from '@/components/CompanyInfo'
import { Mail, Clock, CircleHelp, Bug, Lock, CreditCard, Trash2, Lightbulb } from 'lucide-react'
import styles from './page.module.css'

export async function generateMetadata() {
  const h = await headers()
  if (normalizeMarket(h.get('x-app-market')) !== MARKET_GLOBAL) return TW_METADATA
  const locale = globalLocaleInfo(h.get('x-locale')).code
  const meta = getMessages(locale, MARKET_GLOBAL).meta
  return globalPageMetadata(locale, '/support', { title: meta.supportTitle, description: meta.supportDescription })
}

const TW_METADATA = {
  title: '支援中心 - Dogtor 逗課',
  description: '需要協助嗎？在這裡找到 Dogtor 逗課的聯絡方式、營運公司資訊（超棒軟體科技有限公司）和常見問題的快速解決方案。',
}

export default async function Support() {
  const h = await headers()
  const locale = h.get('x-locale') || 'zh-TW'
  const isGlobal = normalizeMarket(h.get('x-app-market')) === MARKET_GLOBAL
  const m = getMessages(locale, normalizeMarket(h.get('x-app-market')))
  const s = m.support

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className="container">
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>{s.pageTitle}</h1>
            <p className={styles.pageSubtitle}>{s.pageSubtitle}</p>
          </div>

          <div className={styles.content}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{s.contactTitle}</h2>
              <p className={styles.text}>
                {s.contactTextPre} <strong>{s.contactDays}</strong> {s.contactTextPost}
              </p>
              <div className={styles.contactBox}>
                <div className={styles.contactItem}>
                  <Mail className={styles.contactIcon} aria-hidden="true" />
                  <div>
                    <p className={styles.contactLabel}>{s.emailLabel}</p>
                    <a
                      href="mailto:dogtor@superb-tutor.com"
                      className={styles.contactValue}
                    >
                      dogtor@superb-tutor.com
                    </a>
                  </div>
                </div>
                <div className={styles.contactItem}>
                  <Clock className={styles.contactIcon} aria-hidden="true" />
                  <div>
                    <p className={styles.contactLabel}>{s.responseLabel}</p>
                    <p className={styles.contactValue}>{s.responseDays}</p>
                  </div>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{s.quickActionsTitle}</h2>
              <p className={styles.text}>{s.quickActionsText}</p>
              <div className={styles.quickActions}>
                <a href={isGlobal ? localizePath('/faq', locale) : '/faq'} className={styles.actionCard}>
                  <CircleHelp className={styles.actionIcon} aria-hidden="true" />
                  <h3 className={styles.actionTitle}>{s.actions.faq.title}</h3>
                  <p className={styles.actionDesc}>{s.actions.faq.desc}</p>
                </a>
                <a
                  href={`mailto:dogtor@superb-tutor.com?subject=${encodeURIComponent(s.emailSubjects.bug)}`}
                  className={styles.actionCard}
                >
                  <Bug className={styles.actionIcon} aria-hidden="true" />
                  <h3 className={styles.actionTitle}>{s.actions.bug.title}</h3>
                  <p className={styles.actionDesc}>{s.actions.bug.desc}</p>
                </a>
                <a
                  href={`mailto:dogtor@superb-tutor.com?subject=${encodeURIComponent(s.emailSubjects.login)}`}
                  className={styles.actionCard}
                >
                  <Lock className={styles.actionIcon} aria-hidden="true" />
                  <h3 className={styles.actionTitle}>{s.actions.login.title}</h3>
                  <p className={styles.actionDesc}>{s.actions.login.desc}</p>
                </a>
                <a
                  href={`mailto:dogtor@superb-tutor.com?subject=${encodeURIComponent(s.emailSubjects.billing)}`}
                  className={styles.actionCard}
                >
                  <CreditCard className={styles.actionIcon} aria-hidden="true" />
                  <h3 className={styles.actionTitle}>{s.actions.billing.title}</h3>
                  <p className={styles.actionDesc}>{s.actions.billing.desc}</p>
                </a>
                <a
                  href={`mailto:dogtor@superb-tutor.com?subject=${encodeURIComponent(s.emailSubjects.delete)}`}
                  className={styles.actionCard}
                >
                  <Trash2 className={styles.actionIcon} aria-hidden="true" />
                  <h3 className={styles.actionTitle}>{s.actions.delete.title}</h3>
                  <p className={styles.actionDesc}>{s.actions.delete.desc}</p>
                </a>
                <a
                  href={`mailto:dogtor@superb-tutor.com?subject=${encodeURIComponent(s.emailSubjects.feature)}`}
                  className={styles.actionCard}
                >
                  <Lightbulb className={styles.actionIcon} aria-hidden="true" />
                  <h3 className={styles.actionTitle}>{s.actions.feature.title}</h3>
                  <p className={styles.actionDesc}>{s.actions.feature.desc}</p>
                </a>
              </div>
            </section>

            <CompanyInfo messages={m} locale={isGlobal ? 'en' : locale} />

            <section className={styles.tipSection}>
              <h3 className={styles.tipTitle}>
                <Lightbulb size={20} aria-hidden="true" />
                {s.tipTitle}
              </h3>
              <ul className={styles.tipList}>
                {s.tipItems.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <p className={styles.tipNote}>{s.tipNote}</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
