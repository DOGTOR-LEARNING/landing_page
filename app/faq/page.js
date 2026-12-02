import Link from 'next/link'
import { headers } from 'next/headers'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Accordion from '@/components/Accordion'
import StoreButtons from '@/components/StoreButtons'
import { getMessages } from '@/lib/i18n/messages'
import { MARKET_GLOBAL, normalizeMarket, siteUrl } from '@/lib/market'
import styles from './page.module.css'

const GLOBAL_METADATA = {
  title: 'FAQ - Dogtor | AI study app for AP, SAT & GRE prep',
  description:
    'Answers to common questions about Dogtor: is it free, which AP and SAT subjects it covers, how the AI tutor and custom quizzes work, hearts, battles, Dogtor Pro and your account.',
  alternates: { canonical: `${siteUrl(MARKET_GLOBAL)}/faq` },
  openGraph: {
    title: 'FAQ - Dogtor',
    url: `${siteUrl(MARKET_GLOBAL)}/faq`,
    type: 'website',
    locale: 'en_US',
    siteName: 'Dogtor',
    images: ['/DOGTOR_banner.png'],
  },
}

export async function generateMetadata() {
  const h = await headers()
  return normalizeMarket(h.get('x-app-market')) === MARKET_GLOBAL ? GLOBAL_METADATA : TW_METADATA
}

const TW_METADATA = {
  title: '常見問題 - Dogtor 逗課 | 國高中題庫學習 App・家長訂閱 FAQ',
  description:
    'Dogtor 逗課常見問題解答：App 是否免費？支援哪些科目？好友對戰怎麼玩？AI 解題怎麼用？以及 Dogtor Pro 家長訂閱方案、授權碼綁定、學習報告等完整 FAQ。',
  alternates: {
    canonical: 'https://dogtor.superb-tutor.com/faq',
  },
  openGraph: {
    title: '常見問題 FAQ - Dogtor 逗課',
    description:
      'Dogtor 逗課常見問題解答：免費下載、支援科目、好友對戰、AI 解題、帳號管理，以及 Dogtor Pro 家長訂閱方案完整 FAQ。',
    url: 'https://dogtor.superb-tutor.com/faq',
    type: 'website',
    locale: 'zh_TW',
    siteName: 'Dogtor 逗課',
    images: ['/dogtor_cover.png'],
  },
}

export default async function FAQ() {
  const h = await headers()
  const locale = h.get('x-locale') || 'zh-TW'
  const m = getMessages(locale, normalizeMarket(h.get('x-app-market')))
  const faqData = m.faq.items
  const parentSections = m.faq.parentSections || []

  const allFaqItems = [
    ...faqData,
    ...parentSections.flatMap((s) => s.items),
  ]

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: allFaqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }

  return (
    <>
      <Header />
      <main className={styles.main}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <div className="container">
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>{m.faq.pageTitle}</h1>
            <p className={styles.pageSubtitle}>{m.faq.pageSubtitle}</p>
          </div>

          <div className={styles.content}>
            <h2 className={styles.sectionTitle}>{m.faq.studentSectionTitle}</h2>
            <Accordion items={faqData} />

            {parentSections.length > 0 && (
              <div className={styles.parentSection}>
                <h2 className={styles.sectionTitle}>{m.faq.parentSectionTitle}</h2>
                <p className={styles.sectionSubtitle}>{m.faq.parentSectionSubtitle}</p>
                {parentSections.map((section, i) => (
                  <div key={i} className={styles.subsection}>
                    <h3 className={styles.subsectionTitle}>{section.title}</h3>
                    <Accordion items={section.items} defaultOpen={-1} />
                  </div>
                ))}
              </div>
            )}

            {m.faq.downloadCta && (
              <div className={`${styles.ctaBox} ${styles.downloadBox}`}>
                <p className={styles.ctaText}>{m.faq.downloadCta}</p>
                <StoreButtons location="faq_cta" className={styles.storeButtons} />
              </div>
            )}

            <div className={styles.ctaBox}>
              <p className={styles.ctaText}>{m.faq.ctaText}</p>
              <Link href="/support" className="btn btn-secondary">
                {m.faq.contactSupport}
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
