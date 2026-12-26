'use client'

import { useLocale } from '@/components/LocaleProvider'
import { getParentDemo } from '@/data/parentDemo'
import AppDemo from './AppDemo'
import ParentDemo from './ParentDemo'
import styles from './DemoSections.module.css'
import KeepWords from '@/components/KeepWords'

/**
 * 首頁的「玩看看」：標題與箭頭 → 可以操作的 App → children（影片或對戰畫面）。
 * 兩個市場共用，文案與題目由呼叫端給。
 */
export function AppDemoSection({ id, ui, subjects, downloadHref, nestHref, children }) {
  return (
    <section id={id} className={styles.section}>
      <div className={`container ${styles.play}`}>
        <div className={styles.playCopy}>
          <h2><KeepWords>{ui.title}</KeepWords></h2>
          <p className={styles.playLead}>{ui.lead}</p>
          <p className={styles.tap}>
            {ui.tap}
            <svg viewBox="0 0 120 70" fill="none" aria-hidden="true">
              <path d="M6 14c22 34 58 46 104 34" />
              <path d="M92 34c8 5 13 9 19 14-8 3-14 8-20 15" />
            </svg>
          </p>
        </div>
        <AppDemo ui={ui} subjects={subjects} downloadHref={downloadHref} nestHref={nestHref} />
        <div className={styles.playSide}>{children}</div>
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
          <h2><KeepWords>{title || section.title}</KeepWords></h2>
          <p className={styles.lead}>{desc || section.desc}</p>
          <ul className={styles.list}>
            {section.points.map((p) => <li key={p}>{p}</li>)}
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
