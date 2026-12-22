'use client'

import Image from 'next/image'
import Link from 'next/link'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import StoreButtons from '@/components/StoreButtons'
import PhoneFrame from '@/components/PhoneFrame'
import { Trophy, Swords, Clock, BadgeDollarSign, Check, Calculator } from 'lucide-react'
import { trackCTAClick, trackGuideArticleClick } from '@/lib/analytics'
import { useLocalePath, useMessages } from '@/components/LocaleProvider'
import styles from '@/app/page.module.css'

/**
 * Home page of the international site. Shares the Taiwan home page's styles
 * but not its sections: there is no parent plan, learning-support programme,
 * LINE account or Chinese guide library behind this app.
 */
// Screenshots and artwork, in the order of home.showcase and home.features.
const SHOWCASE_IMAGES = ['/global/screen-battle.webp', '/global/screen-pet-nest.webp']
const FEATURE_IMAGES = ['/home-background-sky.png', '/feature_1.png', '/feature_2.png']

export default function GlobalHome() {
  const m = useMessages()
  const proofIcons = { Trophy, Swords, Clock, BadgeDollarSign }
  const h = m.home
  const lp = useLocalePath()

  return (
    <>
      <Header />
      <main className={styles.main}>
        <section className={styles.hero}>
          <div className={styles.heroBackground}></div>
          <div className="container">
            <div className={styles.heroContainer}>
              <div className={styles.heroContent}>
                <div className={styles.badgeRow}>
                  <span className={`${styles.badge} ${styles.badgeStatic}`}>{h.badge}</span>
                  <span className={`${styles.badge} ${styles.badgeOutline} ${styles.badgeStatic} ${styles.rankBadge}`}>
                    <Trophy size={14} strokeWidth={2.4} aria-hidden="true" />
                    {h.rankBadge}
                  </span>
                </div>
                <h1 className={`${styles.heroTitle} ${styles.heroTitleGlobal}`}>
                  {h.heroTitle1}<br />
                  <span className="gradient-text">{h.heroTitle2}</span>
                </h1>
                <p className={styles.heroTagline}>{h.heroTagline}</p>
                <p className={styles.heroSubtitle}>{h.heroSubtitle}</p>
                <StoreButtons location="hero" className={styles.heroCta} />
                <p className={styles.heroNote}>{h.heroNote}</p>
              </div>

              <div className={styles.heroMedia}>
                <div className={styles.heroPhones}>
                  <PhoneFrame
                    src="/global/screen-pet-nest.webp"
                    alt={h.petNestImgAlt}
                    className={styles.heroPhoneBack}
                    priority
                    sizes="(max-width: 768px) 1px, 260px"
                  />
                  <PhoneFrame
                    src="/global/screen-battle.webp"
                    alt={h.battleImgAlt}
                    priority
                    className={styles.heroPhoneFront}
                    sizes="(max-width: 768px) 64vw, 300px"
                  />
                  <div className={`${styles.floatingCard} ${styles.heroFloat}`}>
                    <Image
                      src="/question-corgi.png"
                      alt={h.floatImgAlt}
                      width={60}
                      height={60}
                      className={styles.floatIcon}
                    />
                    <div className={styles.floatText}>
                      <span className={styles.floatTitle}>{h.floatTitle}</span>
                      <span className={styles.floatDesc}>{h.floatDesc}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.proofStrip} aria-label={h.proofAriaLabel}>
          <div className="container">
            <ul className={styles.proofGrid}>
              {h.proofItems.map((item) => {
                const Icon = proofIcons[item.icon] || Trophy
                return (
                  <li key={item.value} className={styles.proofItem}>
                    <span className={styles.proofIcon}>
                      <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                    </span>
                    <span className={styles.proofText}>
                      <strong className={styles.proofValue}>{item.value}</strong>
                      <span className={styles.proofLabel}>{item.label}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
            <div className={styles.proofReviews}>
              <Link href={lp('/reviews')} className={styles.techLink}>{m.reviews.homeLink}</Link>
            </div>
          </div>
        </section>

        <section className={styles.showcase} id="battles">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{h.showcaseTitle}</h2>
              <p className={styles.sectionSubtitle}>{h.showcaseSubtitle}</p>
            </div>
            {h.showcase.map((item, i) => (
              <div
                key={item.title}
                className={`${styles.showcaseRow} ${i % 2 === 1 ? styles.showcaseRowReverse : ''}`}
              >
                <div className={styles.showcaseMedia}>
                  <div className={styles.showcaseGlow} aria-hidden="true" />
                  <PhoneFrame
                    src={SHOWCASE_IMAGES[i]}
                    alt={item.imageAlt}
                    className={styles.showcasePhone}
                    sizes="(max-width: 768px) 62vw, 290px"
                  />
                </div>
                <div className={styles.showcaseContent}>
                  <span className={styles.giftBadge}>{item.badge}</span>
                  <h3 className={styles.showcaseTitle}>{item.title}</h3>
                  <p className={styles.showcaseText}>{item.desc}</p>
                  <ul className={styles.storyPoints}>
                    {item.points.map((point) => (
                      <li key={point}>
                        <Check size={18} strokeWidth={2.6} aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.globalSubjects} id="subjects">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{h.subjectsTitle}</h2>
              <p className={styles.sectionSubtitle}>{h.subjectsSubtitle}</p>
            </div>
            <ul className={styles.subjectChips}>
              {h.subjects.map((subject) => (
                <li key={subject} className={styles.subjectChip}>{subject}</li>
              ))}
            </ul>
            <p className={styles.subjectsNote}>{h.subjectsCustom}</p>
          </div>
        </section>

        <section className={styles.stepsSection} id="how-it-works">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{h.stepsTitle}</h2>
              <p className={styles.sectionSubtitle}>{h.stepsSubtitle}</p>
            </div>
            <ol className={styles.stepsGrid}>
              {h.steps.map((step, i) => (
                <li key={step.title} className={styles.stepCard}>
                  <span className={styles.stepNumber} aria-hidden="true">{i + 1}</span>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDesc}>{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className={styles.features} id="features">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{h.featuresSectionTitle}</h2>
              <p className={styles.sectionSubtitle}>{h.featuresSectionSubtitle}</p>
              <Link href={lp('/technology')} className={styles.techLink}>{h.featuresTechLink}</Link>
            </div>

            <div className={styles.featuresGrid}>
              {h.features.map((feature, i) => (
                <article key={feature.title} className={`${styles.featureCard} card`}>
                  <div className={styles.featureImageContainer}>
                    <Image
                      src={FEATURE_IMAGES[i]}
                      alt={feature.imageAlt}
                      fill
                      className={styles.featureImage}
                    />
                  </div>
                  <div className={styles.featureOverlay}></div>
                  <div className={styles.featureContent}>
                    <h3 className={styles.featureTitle}>{feature.title}</h3>
                    <p className={styles.featureDesc}>{feature.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.storySection} id="story">
          <div className="container">
            <div className={styles.storyContainer}>
              <div className={styles.storyMedia}>
                <PhoneFrame
                  src="/global/screen-splash.webp"
                  alt={h.splashImgAlt}
                  className={styles.storyPhone}
                  sizes="(max-width: 768px) 60vw, 280px"
                />
                <div className={styles.storyRank}>
                  <Trophy size={28} strokeWidth={2.2} aria-hidden="true" />
                  <span>
                    <strong>#1</strong>
                    <small>{h.storyRankLabel}</small>
                  </span>
                </div>
              </div>
              <div className={styles.storyContent}>
                <span className={styles.giftBadge}>{h.storyBadge}</span>
                <h2 className={styles.storyTitle}>{h.storyTitle}</h2>
                <p className={styles.storyText}>{h.storyP1}</p>
                <p className={styles.storyText}>{h.storyP2}</p>
                <ul className={styles.storyPoints}>
                  {h.storyPoints.map((point) => (
                    <li key={point}>
                      <Check size={18} strokeWidth={2.6} aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <Link href={lp('/about')} className={styles.techLink}>{h.storyLink}</Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.giftSection} id="ap-score-calculator">
          <div className="container">
            <div className={styles.giftCard}>
              <div className={styles.giftContent}>
                <span className={styles.giftBadge}>
                  <Calculator size={16} strokeWidth={2.4} aria-hidden="true" />
                  {h.calcBadge}
                </span>
                <h2 className={styles.giftTitle}>{h.calcTitle}</h2>
                <p className={styles.giftDesc}>{h.calcDesc}</p>
              </div>
              <div className={styles.giftActions}>
                <Link
                  href={lp('/ap-score-calculator')}
                  className="btn btn-primary"
                  onClick={() => trackCTAClick('ap_score_calculator', 'home_section')}
                >
                  <Calculator size={18} strokeWidth={2.4} aria-hidden="true" />
                  {h.calcButton}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.guideSection} id="guides">
          <div className="container">
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{h.guidesTitle}</h2>
              <p className={styles.sectionSubtitle}>{h.guidesSubtitle}</p>
            </div>
            <div className={styles.guideGrid}>
              {h.guides.map((guide) => (
                <Link
                  key={guide.slug}
                  href={lp(`/guide/${guide.slug}`)}
                  className={styles.guideCard}
                  onClick={() => trackGuideArticleClick(guide.slug, guide.category)}
                >
                  <span className={styles.guideCategory}>{guide.category}</span>
                  <h3 className={styles.guideTitle}>{guide.title}</h3>
                  <p className={styles.guideExcerpt}>{guide.excerpt}</p>
                </Link>
              ))}
            </div>
            <div className={styles.guideCta}>
              <Link href={lp('/guide')} className="btn btn-secondary" onClick={() => trackCTAClick('view_all_guides', 'home_guides')}>
                {h.guidesAll}
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.ctaSection} id="download">
          <div className="container">
            <div className={styles.ctaContainer}>
              <h2 className={styles.ctaTitle}>{h.ctaTitle}</h2>
              <p className={styles.ctaSubtitle}>{h.ctaSubtitle}</p>
              <StoreButtons location="bottom_cta" className={styles.globalCtaButtons} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
