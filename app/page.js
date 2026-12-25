'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Heart, GraduationCap, Smile, Gift } from 'lucide-react'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { useLocale, useMarket, useMessages } from '@/components/LocaleProvider'
import GlobalHome from '@/components/GlobalHome'
import { MARKET_GLOBAL } from '@/lib/market'
import { getFeaturedArticles } from '@/lib/articles'
import { trackCTAClick, trackGuideArticleClick } from '@/lib/analytics'
import LineCtaButton from '@/components/LineCtaButton'
import StoreButtons from '@/components/StoreButtons'
import LiteYouTube from '@/components/LiteYouTube'
import { AppDemoSection, ParentDemoSection } from '@/components/demo/DemoSections'
import PetNest from '@/components/demo/PetNest'
import { getAppDemo } from '@/data/appDemo'
import styles from './page.module.css'

const testimonialIcons = { Heart, GraduationCap, Smile }

export default function Home() {
  const market = useMarket()
  const m = useMessages()
  const demo = getAppDemo(useLocale())
  if (market === MARKET_GLOBAL) return <GlobalHome />
  const featuredArticles = getFeaturedArticles(4)

  return (
    <>
      <Header />
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className={styles.heroBackground}></div>
          <div className="container">
            <div className={styles.heroContainer}>
              <div className={styles.heroContent}>
                <div className={styles.badgeRow}>
                  <Link
                    href="/parent-pro"
                    className={styles.badge}
                    onClick={() => trackCTAClick('parent_pro', 'hero_badge')}
                  >
                    {m.home.badge}
                  </Link>
                  <Link
                    href="/learning-support"
                    className={`${styles.badge} ${styles.badgeOutline}`}
                    onClick={() => trackCTAClick('learning_support', 'hero_badge')}
                  >
                    {m.learningSupport.homeBadge}
                  </Link>
                </div>
                <h1 className={styles.heroTitle}>
                  {m.home.heroTitle1}<br />
                  <span className="gradient-text">{m.home.heroTitle2}</span>
                </h1>
                <p className={styles.heroTagline}>{m.home.heroTagline}</p>
                <p className={styles.heroSubtitle}>{m.home.heroSubtitle}</p>
                <StoreButtons location="hero" className={styles.heroCta} />
                <a
                  href="#try"
                  className={styles.tryLink}
                  onClick={() => trackCTAClick('app_demo', 'hero')}
                >
                  {m.home.tryDemo}
                </a>
                <LineCtaButton label={m.home.lineCta} location="hero_line_cta" className={styles.lineCtaHome} />
              </div>

              <div className={styles.heroMedia}>
                <div className={styles.phoneMockup}>
                  <div className={styles.phoneFrame}>
                    <Image
                      src="/dogtor_cover.png"
                      alt={m.home.appImgAlt}
                      width={300}
                      height={650}
                      preload
                      sizes="(max-width: 767px) 280px, 320px"
                      className={styles.screenImg}
                    />
                  </div>
                  <div className={styles.floatingCard}>
                    <Image
                      src="/question-corgi.png"
                      alt={m.home.floatImgAlt}
                      width={60}
                      height={60}
                      className={styles.floatIcon}
                    />
                    <div className={styles.floatText}>
                      <span className={styles.floatTitle}>{m.home.floatTitle}</span>
                      <span className={styles.floatDesc}>{m.home.floatDesc}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <AppDemoSection id="try" ui={demo.ui} subjects={demo.subjects} downloadHref="/download?from=home_demo" nestHref="#pets">
          <LiteYouTube
            id="UeC47DDqQs0"
            title={m.home.videoTitle}
            playLabel={m.home.videoPlay}
            vertical
            autoplayInView
          />
        </AppDemoSection>

        {/* 學習代理人的循環：練習 → 弱點 → 今天的複習 → 提醒與再挑戰 */}
        <section className={styles.agentSection} id="agent">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{m.home.agentTitle}</h2>
              <p className={styles.sectionSubtitle}>{m.home.agentSubtitle}</p>
            </div>
            <ol className={styles.agentSteps}>
              {m.home.agentSteps.map((step) => (
                <li key={step.title} className={styles.agentStep}>
                  <h3 className={styles.agentStepTitle}>{step.title}</h3>
                  <p className={styles.agentStepDesc}>{step.desc}</p>
                </li>
              ))}
            </ol>
            <p className={styles.agentMore}>
              <Link href="/guide/xue-sheng-du-shu-ai-agent-tui-jian" className={styles.techLink}>{m.home.agentLink}</Link>
            </p>
          </div>
        </section>

        {/* Features Section */}
        <section className={styles.features} id="features">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{m.home.featuresSectionTitle}</h2>
              <p className={styles.sectionSubtitle}>{m.home.featuresSectionSubtitle}</p>
              <Link href="/technology" className={styles.techLink}>{m.home.featuresTechLink}</Link>
            </div>

            <div className={styles.featuresGrid}>
              <article className={`${styles.featureCard} card`}>
                <div className={styles.featureImageContainer}>
                  <Image
                    src="/feature_1.png"
                    alt={m.home.featureTeamImgAlt}
                    fill
                    sizes="(max-width: 767px) 100vw, 360px"
                    className={styles.featureImage}
                  />
                </div>
                <div className={styles.featureOverlay}></div>
                <div className={styles.featureContent}>
                  <h3 className={styles.featureTitle}>{m.home.featureTeamTitle}</h3>
                  <p className={styles.featureDesc}>{m.home.featureTeamDesc}</p>
                </div>
              </article>

              <article className={`${styles.featureCard} card`}>
                <div className={styles.featureImageContainer}>
                  <Image
                    src="/feature_2.png"
                    alt={m.home.feature1ImgAlt}
                    fill
                    sizes="(max-width: 767px) 100vw, 360px"
                    className={styles.featureImage}
                  />
                </div>
                <div className={styles.featureOverlay}></div>
                <div className={styles.featureContent}>
                  <h3 className={styles.featureTitle}>{m.home.feature1Title}</h3>
                  <p className={styles.featureDesc}>{m.home.feature1Desc}</p>
                </div>
              </article>

              <article className={`${styles.featureCard} card`}>
                <div className={styles.featureImageContainer}>
                  <Image
                    src="/home-background-sky.png"
                    alt={m.home.feature3ImgAlt}
                    fill
                    sizes="(max-width: 767px) 100vw, 360px"
                    className={styles.featureImage}
                  />
                </div>
                <div className={styles.featureOverlay}></div>
                <div className={styles.featureContent}>
                  <h3 className={styles.featureTitle}>{m.home.feature3Title}</h3>
                  <p className={styles.featureDesc}>{m.home.feature3Desc}</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <PetNest id="pets" copy={m.home.pets} />

        {/* 家長報告互動範例，下面接家長見證 */}
        <ParentDemoSection
          id="parent-demo"
          location="home"
          title={m.parentPro.homeSectionTitle}
          desc={m.parentPro.homeSectionDesc}
        >
          <Link href="/parent-pro" className="btn btn-primary" onClick={() => trackCTAClick('parent_pro', 'home_section')}>
            {m.parentPro.homeSectionButton}
          </Link>
        </ParentDemoSection>

        {/* Parent Pro Section */}
        <section className={styles.parentProSection}>
          <div className="container">
            <div className={styles.parentProContainer}>
              <p className={styles.parentProTrust}>{m.parentPro.homeSectionTrust}</p>
            </div>
            <div className={styles.parentProTestimonials}>
              {m.parentPro.homeTestimonials.map((t, i) => {
                const Icon = testimonialIcons[t.icon] || Smile
                return (
                <div key={i} className={styles.parentProCard}>
                  <p className={styles.parentProQuote}>{t.quote}</p>
                  <div className={styles.parentProAuthor}>
                    <span
                      className={styles.parentProAvatar}
                      style={{ backgroundColor: `${t.color}22`, color: t.color }}
                    >
                      <Icon size={22} strokeWidth={2.25} aria-hidden="true" />
                    </span>
                    <span className={styles.parentProAuthorInfo}>
                      <span className={styles.parentProAuthorName}>{t.name}</span>
                      <span className={styles.parentProAuthorRole}>{t.role}</span>
                    </span>
                  </div>
                </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Gift Section */}
        <section className={styles.giftSection} id="gift">
          <div className="container">
            <div className={styles.giftCard}>
              <div className={styles.giftContent}>
                <span className={styles.giftBadge}>
                  <Gift size={16} strokeWidth={2.4} aria-hidden="true" />
                  {m.gift.homeBadge}
                </span>
                <h2 className={styles.giftTitle}>{m.gift.homeTitle}</h2>
                <p className={styles.giftDesc}>{m.gift.homeDesc}</p>
              </div>
              <div className={styles.giftActions}>
                <Link
                  href="/gift"
                  className="btn btn-primary"
                  onClick={() => trackCTAClick('gift', 'home_section')}
                >
                  <Gift size={18} strokeWidth={2.4} aria-hidden="true" />
                  {m.gift.homeGiftButton}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Guides */}
        {featuredArticles.length > 0 && (
          <section className={styles.guideSection}>
            <div className="container">
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>{m.home.guideSectionTitle}</h2>
                <p className={styles.sectionSubtitle}>{m.home.guideSectionSubtitle}</p>
              </div>
              <div className={styles.guideGrid}>
                {featuredArticles.map((article) => (
                  <Link
                    key={article.slug}
                    href={`/guide/${article.slug}`}
                    className={styles.guideCard}
                    onClick={() => trackGuideArticleClick(article.slug, article.category)}
                  >
                    <span className={styles.guideCategory}>{article.category}</span>
                    <h3 className={styles.guideTitle}>{article.title}</h3>
                    <p className={styles.guideExcerpt}>{article.excerpt}</p>
                  </Link>
                ))}
              </div>
              <div className={styles.guideCta}>
                <Link href="/guide" className="btn btn-secondary" onClick={() => trackCTAClick('view_all_guides', 'home_guides')}>
                  {m.home.viewAllGuides}
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* CTA Section */}
        <section className={styles.ctaSection}>
          <div className="container">
            <div className={styles.ctaContainer}>
              <h2 className={styles.ctaTitle}>{m.home.ctaTitle}</h2>
              <p className={styles.ctaSubtitle}>{m.home.ctaSubtitle}</p>
              <StoreButtons location="bottom_cta" className={styles.globalCtaButtons} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
