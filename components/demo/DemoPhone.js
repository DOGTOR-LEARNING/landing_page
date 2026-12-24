import styles from './DemoPhone.module.css'

/** 互動 demo 共用的手機外框。裡面放真的 DOM，不是截圖。 */
export default function DemoPhone({ label, screenClassName = '', children }) {
  return (
    <div className={styles.phone} role="region" aria-label={label}>
      <div className={`${styles.screen} ${screenClassName}`}>{children}</div>
    </div>
  )
}
