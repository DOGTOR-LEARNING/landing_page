'use client'

import { useLocale } from '@/components/LocaleProvider'
import { getAppDemo } from '@/data/appDemo'
import { getParentDemo } from '@/data/parentDemo'
import AppDemo from './AppDemo'
import ParentDemo from './ParentDemo'
import styles from './DemoSections.module.css'

/** 首頁的「先玩一關」：左邊說明三個步驟，右邊是可以操作的 App。 */
export function AppDemoSection({ id, parentHref }) {
  const { ui } = getAppDemo(useLocale())
  return (
    <section id={id} className={styles.section}>
      <div className={`container ${styles.layout}`}>
        <div className={styles.copy}>
          <h2>{ui.title}</h2>
          <p className={styles.lead}>{ui.subtitle}</p>
          <ol className={styles.list}>
            {ui.steps.map((s) => (
              <li key={s.title}><h3>{s.title}</h3><p>{s.desc}</p></li>
            ))}
          </ol>
        </div>
        <div className={styles.media}>
          <AppDemo parentHref={parentHref} />
          <p className={styles.note}>{ui.note}</p>
        </div>
      </div>
    </section>
  )
}

/** 家長報告的互動範例。children 放在說明文字下方，各頁自己決定要接什麼按鈕。 */
export function ParentDemoSection({ id, location, title, desc, children }) {
  const { ui, section } = getParentDemo(useLocale())
  return (
    <section id={id} className={styles.section}>
      <div className={`container ${styles.layout} ${styles.reverse}`}>
        <div className={styles.copy}>
          <p className={styles.badge}>{section.badge}</p>
          <h2>{title || section.title}</h2>
          <p className={styles.lead}>{desc || section.desc}</p>
          <ul className={styles.list}>
            {section.points.map((p) => (
              <li key={p.title}><h3>{p.title}</h3><p>{p.desc}</p></li>
            ))}
          </ul>
          {children && <div className={styles.cta}>{children}</div>}
        </div>
        <div className={styles.media}>
          <ParentDemo location={location} />
          <p className={styles.note}>{ui.note}</p>
        </div>
      </div>
    </section>
  )
}
