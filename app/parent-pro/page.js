'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { useLocale, useMessages } from '@/components/LocaleProvider'
import { findPromo, promoView as getPromoView, subscribeHref } from '@/lib/promoCodes'
import AnimatedIcon from '@/components/AnimatedIcons'
import { trackCTAClick, trackPricingPlanClick } from '@/lib/analytics'
import ParentProStickyCta from '@/components/ParentProStickyCta'
import LineCtaButton from '@/components/LineCtaButton'
import { ParentDemoSection } from '@/components/demo/DemoSections'
import styles from './page.module.css'
import KeepWords from '@/components/KeepWords'

const PARENT_SLIDES = [1, 2, 3, 4, 5, 6, 7, 8]

export default function ParentPro() {
  const m = useMessages()
  const pp = m.parentPro
  const sub = m.subscribe
  const locale = useLocale()
  // A booth QR code or promo link opens this page with ?discount=CODE. Read
  // after mount so the static page renders the same on server and client.
  const [promo, setPromo] = useState(null)
  useEffect(() => {
    setPromo(findPromo(new URLSearchParams(window.location.search).get('discount')))
  }, [])
  const pv = getPromoView(promo, locale)

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className="container">
          {/* Hero */}
          <section className={styles.hero}>
            {pv && (
              <div className={styles.promoBanner}>
                <p className={styles.promoBannerTitle}>
                  {pv.event ? sub.promoEventNotice(pv) : sub.promoNotice(pv)}
                </p>
                <p className={styles.promoBannerCode}>{sub.promoCodeLine(pv)}</p>
                <LineCtaButton
                  label={sub.promoLineButton}
                  location="parent_pro_promo_banner_line"
                  className={styles.promoBannerLineCta}
                />
                <p className={styles.promoBannerHint}>{sub.promoLineHint}</p>
              </div>
            )}
            <div className={styles.heroBadge}>{pp.heroBadge}</div>

            <div className={styles.heroTitleRow}>
              <h1 className={styles.heroTitle}>
                {pp.heroTitle}
                <br />
                <span className="gradient-text">{pp.heroTitleHighlight}</span>
              </h1>
              <div className={styles.heroCorgi} aria-hidden="true">
                <div className={styles.heroCorgiAura} />
                <div className={styles.heroCorgiSparkle} data-sparkle="1" />
                <div className={styles.heroCorgiSparkle} data-sparkle="2" />
                <div className={styles.heroCorgiSparkle} data-sparkle="3" />
                <div className={styles.heroCorgiImgWrap}>
                  <Image
                    src="/question-corgi.png"
                    alt=""
                    width={320}
                    height={285}
                    className={styles.heroCorgiImg}
                    preload
                  />
                </div>
              </div>
            </div>

            <p className={styles.heroTagline}>{pp.heroTagline}</p>

            <div className={styles.heroBenefits}>
              {pp.planFeatures.slice(0, 4).map((f, i) => (
                <div key={i} className={styles.heroBenefit}>
                  <AnimatedIcon name={f.icon} size={18} color={f.color} strokeWidth={2.5} />
                  <span>{f.text}</span>
                </div>
              ))}
            </div>

            <div id="hero-cta" className={styles.heroCtas}>
              <Link
                href={subscribeHref('monthly', promo)}
                className={styles.heroCtaPrimary}
                onClick={() => trackPricingPlanClick('monthly')}
              >
                {pp.subscribeButton}
              </Link>
              <a href="#features" className={styles.heroCtaSecondary}>
                {pp.viewPlansButton}
              </a>
            </div>

            <LineCtaButton
              label={pp.lineButton}
              location="parent_pro_hero_line"
              className={styles.heroLineCta}
            />

            {!pv && (
            <p className={styles.heroPriceHint}>
              {pp.heroSaleTag && (
                <a href="#pricing" className={styles.heroSaleTag}>{pp.heroSaleTag}</a>
              )}
              {pp.heroPriceHint}
            </p>
            )}
          </section>
        </div>

        {/* Parent feature carousel (continuous auto left-scroll) */}
        <section className={styles.parentCarousel} aria-label={pp.heroBadge}>
          <div className={styles.parentCarouselTrack}>
            {[...PARENT_SLIDES, ...PARENT_SLIDES].map((idx, i) => (
              <div
                key={i}
                className={styles.parentSlide}
                aria-hidden={i >= PARENT_SLIDES.length ? 'true' : undefined}
              >
                <Image
                  src={`/page-0${idx}.jpg`}
                  alt={`DOGTOR Parent Pro ${idx}`}
                  width={675}
                  height={844}
                  className={styles.parentSlideImg}
                  sizes="(max-width: 768px) 68vw, 320px"
                />
              </div>
            ))}
          </div>
        </section>

        <div className="container">
          {/* 痛點共鳴 + 品牌故事：原本卡在 hero CTA 前面，移到產品畫面之後 */}
          <section className={styles.empathySection}>
            <div className={styles.heroQuestions}>
              <p className={styles.heroQuestionsTitle}>{pp.heroQuestionsTitle}</p>
              <ul className={styles.heroQuestionsList}>
                {pp.heroQuestions.map((q, i) => (
                  <li key={i} className={styles.heroQuestion}>{q}</li>
                ))}
              </ul>
            </div>
            <p className={styles.storyDesc}>{pp.storyDesc}</p>
          </section>

        </div>

        {/* 核心功能：可以操作的 LINE 報告範例 */}
        <ParentDemoSection id="features" location="parent_pro">
          <Link
            href={subscribeHref('monthly', promo)}
            className={styles.heroCtaPrimary}
            onClick={() => trackPricingPlanClick('monthly_demo')}
          >
            {pp.subscribeButton}
          </Link>
        </ParentDemoSection>

        <div className="container">
          {/* 孩子的帳號會一起升級的功能 */}
          <section className={styles.splitSection}>
            <div className={styles.splitText}>
              <h2 className={styles.splitTitle}><KeepWords>{pp.gridTitle}</KeepWords></h2>
              <p className={styles.splitDesc}>{pp.gridSubtitle}</p>

              <div className={styles.featureList}>
                {[
                  ['BatteryCharging', '#FFD166', pp.featureEnergyTitle, pp.featureEnergyDesc],
                  ['Camera', '#55C4DF', pp.featureCustomTitle, pp.featureCustomDesc],
                  ['Sparkles', '#FF7D99', pp.featureNotebookTitle, pp.featureNotebookDesc],
                ].map(([icon, color, title, desc]) => (
                  <div key={icon} className={styles.featureItem}>
                    <div className={styles.featureItemIcon}>
                      <AnimatedIcon name={icon} size={24} color={color} strokeWidth={2} variant="float" />
                    </div>
                    <div className={styles.featureItemText}>
                      <h3 className={styles.featureItemTitle}>{title}</h3>
                      <p className={styles.featureItemDesc}>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.splitImage}>
              <div className={styles.imagePlaceholder}>
                <Image
                  src="/question-corgi.png"
                  alt=""
                  width={600}
                  height={400}
                  sizes="(max-width: 991px) 100vw, 560px"
                  className={styles.splitFeatureImg}
                />
              </div>
            </div>
          </section>

          {/* Pricing */}
          <section id="pricing" className={styles.pricingSection}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}><KeepWords>{pp.pricingTitle}</KeepWords></h2>
              <p className={styles.sectionSubtitle}>{pp.pricingSubtitle}</p>
              {pv ? (
                <p className={styles.promoNotice}>
                  {pv.event ? sub.promoEventNotice(pv) : sub.promoNotice(pv)}
                </p>
              ) : pp.promoNotice && (
                <p className={styles.promoNotice}>{pp.promoNotice}</p>
              )}
            </div>

            <div className={styles.pricingFeatures}>
              {pp.planFeatures.map((f, i) => (
                <div key={i} className={`${styles.featureItemRow} ${f.important ? styles.featureItemImportant : ''}`}>
                  <AnimatedIcon name={f.icon} size={f.important ? 28 : 24} color={f.color} />
                  <span>{f.text}</span>
                </div>
              ))}
            </div>

            <div className={styles.pricingGrid}>
              <div className={styles.pricingCard}>
                {(pv || pp.promoBadge) && (
                  <div className={styles.promoBadge}>{pv ? sub.promoBadge(pv) : pp.promoBadge}</div>
                )}
                <h3 className={styles.planName}>{pp.monthlyPlan}</h3>
                {pp.monthlyOriginalPrice && (
                  <p className={styles.planOriginalPrice}>{pp.monthlyOriginalPrice}</p>
                )}
                <p className={styles.planPrice}>{pv ? sub.promoMonthlyPrice(pv) : pp.monthlyPrice}</p>
                <p className={styles.planDailyPrice}>{pv ? sub.promoMonthlyRenewal : pp.monthlyDailyPrice}</p>
                <div style={{ flexGrow: 1 }} />
                <Link href={subscribeHref('monthly', promo)} className={styles.subscribeBtn} onClick={() => trackPricingPlanClick('monthly')}>
                  {pp.subscribeButton}
                </Link>
              </div>

              <div className={`${styles.pricingCard} ${styles.pricingCardPopular}`}>
                <div className={styles.popularBadge}>{pp.yearlySave}</div>
                <h3 className={styles.planName}>{pp.yearlyPlan}</h3>
                {pp.yearlyOriginalPrice && (
                  <p className={styles.planOriginalPrice}>{pp.yearlyOriginalPrice}</p>
                )}
                <p className={styles.planPrice}>{pv ? sub.promoYearlyPrice(pv) : pp.yearlyPrice}</p>
                <p className={styles.planDailyPrice}>{pv ? sub.promoYearlyRenewal : pp.yearlyDailyPrice}</p>
                <div style={{ flexGrow: 1 }} />
                <Link href={subscribeHref('yearly', promo)} className={styles.subscribeBtn} onClick={() => trackPricingPlanClick('yearly')}>
                  {pp.subscribeButton}
                </Link>
              </div>
            </div>
            {pv ? (
              <p className={styles.trialNote}>{sub.promoTrialNote(pv)}</p>
            ) : pp.trialNote && <p className={styles.trialNote}>{pp.trialNote}</p>}
            <p className={styles.manageLink}>
              {pp.alreadySubscribed}{' '}
              <Link href="/subscribe/manage">{pp.manageLink}</Link>
            </p>
          </section>
        </div>
      </main>
      <ParentProStickyCta
        label={pp.stickyCtaLabel}
        hint={pp.stickyCtaHint}
        buttonText={pp.stickyCtaButton}
        href={subscribeHref('monthly', promo)}
      />
      <Footer />
    </>
  )
}
