import Link from 'next/link'
import Image from 'next/image'
import { headers } from 'next/headers'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import CompanyInfo from '@/components/CompanyInfo'
import { getMessages } from '@/lib/i18n/messages'
import { MARKET_GLOBAL, MARKET_TW, normalizeMarket, siteUrl } from '@/lib/market'
import { globalPageMetadata } from '@/lib/globalSeo'
import { globalLocaleInfo, localizePath } from '@/lib/globalLocales'
import StoreButtons from '@/components/StoreButtons'
import styles from './page.module.css'
import KeepWords from '@/components/KeepWords'

const TEAM_MEMBERS = [
  { nickname: 'Pierre', name: '陳冠宇', roleZh: '執行長', roleEn: 'CEO', avatar: '/pierre_ava.png', website: 'https://www.pierre-chen.com/' },
  { nickname: 'Bowen', name: '陳泊華', roleZh: '技術長', roleEn: 'CTO', avatar: '/bowen_ava.png' },
  { nickname: 'Dino', name: '丁崇耘', roleZh: '產品長', roleEn: 'CPO', avatar: '/dino_ava.png' },
  { nickname: null, name: '李宜嘉', roleZh: '行銷長', roleEn: 'CMO', avatar: '/yichia_ava.png' },
]

export async function generateMetadata() {
  const h = await headers()
  if (normalizeMarket(h.get('x-app-market')) !== MARKET_GLOBAL) return TW_METADATA
  const locale = globalLocaleInfo(h.get('x-locale')).code
  const meta = getMessages(locale, MARKET_GLOBAL).meta
  return globalPageMetadata(locale, '/about', { title: meta.aboutTitle, description: meta.aboutDescription })
}

const TW_METADATA = {
  title: '關於我們 - Dogtor 逗課 | 國高中生 AI 學習 App｜團隊介紹',
  description:
    'Dogtor 逗課是專為國高中生打造的 AI 學習 App，由超棒軟體科技有限公司（SuperB Software Technology Co., Ltd.）開發及營運。由台大學生與補習班老師聯手開發，並由多位台大教授顧問在 AI、軟體、HCI、學習互動等方面提供專業指導，讓會考學測複習變有趣又有效率。',
}

export default async function About() {
  const h = await headers()
  const locale = h.get('x-locale') || 'zh-TW'
  const market = normalizeMarket(h.get('x-app-market'))
  const isGlobal = market === MARKET_GLOBAL
  const m = getMessages(locale, market)
  const lp = (path) => (isGlobal ? localizePath(path, locale) : path)

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className="container">
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>{m.about.pageTitle}</h1>
            <p className={styles.pageSubtitle}>{m.about.pageSubtitle}</p>
          </div>

          <div className={styles.content}>
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}><KeepWords>{m.about.whyTitle}</KeepWords></h2>
              <p className={styles.text}>{m.about.whyP1}</p>
              <p className={styles.text}>{m.about.whyP2}</p>
              <p className={styles.text}>{m.about.whyP3}</p>
            </section>

            {m.about.beliefs && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>{m.about.beliefsTitle}</h2>
                <div className={styles.beliefGrid}>
                  {m.about.beliefs.map((b) => (
                    <div key={b.title} className={styles.beliefCard}>
                      <span className={styles.beliefEmoji} aria-hidden="true">{b.emoji}</span>
                      <h3 className={styles.beliefTitle}>{b.title}</h3>
                      <p className={styles.beliefText}>{b.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{m.about.teamTitle}</h2>
              <p className={styles.text}>{m.about.teamP1}</p>
              <p className={styles.text}>{m.about.teamP2}</p>
              <div className={styles.contactBox}>
                <p className={styles.contactLabel}>{m.about.contactLabel}</p>
                <a href="mailto:dogtor@superb-tutor.com" className={styles.contactEmail}>
                  dogtor@superb-tutor.com
                </a>
              </div>
            </section>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{m.about.teamMembersTitle}</h2>
              <div className={styles.teamGrid}>
                {TEAM_MEMBERS.map((member) => (
                  <div key={member.name} className={styles.memberCard}>
                    <div className={styles.memberAvatar}>
                      <Image
                        src={member.avatar}
                        alt={member.nickname ? `${member.nickname} ${member.name}` : member.name}
                        width={80}
                        height={80}
                        className={styles.memberAvatarImg}
                      />
                    </div>
                    <div className={styles.memberInfo}>
                      <p className={styles.memberName}>
                        {member.website ? (
                          <a href={member.website} className={styles.memberNameLink} target="_blank" rel="noreferrer">
                            {member.nickname ? `${member.nickname} ${member.name}` : member.name}
                          </a>
                        ) : (
                          member.nickname ? `${member.nickname} ${member.name}` : member.name
                        )}
                      </p>
                      <p className={styles.memberRole}>
                        {!isGlobal && <span>{member.roleZh}</span>}
                        <span className={styles.memberRoleEn}>{member.roleEn}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 兩個市場的網站在正文互相引用（footer 之外），讓搜尋引擎與 AI
                把 dogtor 與 global 兩站視為同一個品牌的兩個版本。 */}
            {m.about.editions && (
              <section className={styles.section}>
                <h2 className={styles.sectionTitle}>{m.about.editions.title}</h2>
                <p className={styles.text}>
                  {m.about.editions.before}
                  <a
                    href={siteUrl(isGlobal ? MARKET_TW : MARKET_GLOBAL)}
                    hrefLang={isGlobal ? 'zh-TW' : 'en'}
                    className={styles.inlineLink}
                  >
                    {m.about.editions.linkText}
                  </a>
                  {m.about.editions.after}
                </p>
              </section>
            )}

            <CompanyInfo messages={m} locale={isGlobal ? 'en' : locale} />

            <section className={styles.ctaSection}>
              <h2 className={styles.ctaTitle}><KeepWords>{m.about.ctaTitle}</KeepWords></h2>
              <p className={styles.ctaText}>{m.about.ctaText}</p>
              <div className={styles.ctaButtons}>
                <StoreButtons location="about_cta" className={styles.storeButtons} />
                <Link href={lp('/support')} className="btn btn-secondary">
                  {m.about.contactSupport}
                </Link>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
