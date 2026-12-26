import { BatteryFull, Signal, Wifi } from 'lucide-react'
import styles from './DemoPhone.module.css'

/** 互動 demo 共用的手機外框。裡面放真的 DOM，不是截圖。
 *  dark：狀態列在深色底上，改用白字。
 *  高度至少 660px，內容更長時整支手機跟著變長，不在框裡再捲一層。 */
export default function DemoPhone({ label, dark = false, screenClassName = '', children }) {
  return (
    <div className={styles.phone} role="region" aria-label={label}>
      <div className={`${styles.screen} ${screenClassName}`}>
        <div className={`${styles.status} ${dark ? styles.statusDark : ''}`} aria-hidden="true">
          <span>10:30</span>
          <i />
          <span><Signal size={13} /><Wifi size={13} /><BatteryFull size={16} /></span>
        </div>
        {children}
      </div>
    </div>
  )
}
