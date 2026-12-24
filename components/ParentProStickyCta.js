'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { trackPricingPlanClick } from '@/lib/analytics'
import styles from './ParentProStickyCta.module.css'

/**
 * 手機版底部常駐 CTA。parent-pro 很長，捲過 hero 之後就沒有隨手可點的按鈕，
 * 這條 bar 補上那段空窗；捲到定價區或互動 demo 時自動收起，避免同一畫面出現兩個主要 CTA，
 * 也不會蓋住 demo 底部的選單。
 */
export default function ParentProStickyCta({
  label,
  hint,
  buttonText,
  href = '/subscribe?plan=monthly',
}) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const heroCta = document.getElementById('hero-cta')
    const quietZones = ['features', 'pricing'].map((id) => document.getElementById(id)).filter(Boolean)
    if (!heroCta) return

    let heroScrolledPast = false
    const inView = new Set()
    const apply = () => setVisible(heroScrolledPast && inView.size === 0)

    // hero 的按鈕捲出畫面「上方」才顯示，往下捲還沒到 hero 時不要跳出來
    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        heroScrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0
        apply()
      },
      { threshold: 0 }
    )
    heroObserver.observe(heroCta)

    const zoneObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) inView.add(entry.target)
        else inView.delete(entry.target)
      })
      apply()
    }, { rootMargin: '-40% 0px -40% 0px' }) // 只看畫面中間：區塊剛露出一角時先不收
    quietZones.forEach((zone) => zoneObserver.observe(zone))

    return () => {
      heroObserver.disconnect()
      zoneObserver.disconnect()
    }
  }, [])

  if (!label) return null

  return (
    <div
      className={`${styles.bar} ${visible ? styles.barVisible : ''}`}
      aria-hidden={visible ? undefined : 'true'}
    >
      <div className={styles.text}>
        <span className={styles.label}>{label}</span>
        {hint && <span className={styles.hint}>{hint}</span>}
      </div>
      <Link
        href={href}
        className={styles.button}
        tabIndex={visible ? undefined : -1}
        onClick={() => trackPricingPlanClick('monthly_sticky')}
      >
        {buttonText}
      </Link>
    </div>
  )
}
