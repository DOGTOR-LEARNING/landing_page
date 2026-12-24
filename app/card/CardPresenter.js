'use client'

import { useEffect, useState } from 'react'
import { TEAM_CARDS, getTeamCard } from '@/lib/teamCards'
import styles from './card.module.css'

const MODES = [
  { id: 'link', label: '名片頁', hint: '相機或 LINE 都能掃，開啟後按「儲存到手機聯絡人」' },
  { id: 'contact', label: '直接存聯絡人', hint: '請用手機內建相機掃，不用網路也能存' },
]

export default function CardPresenter() {
  const [slug, setSlug] = useState(TEAM_CARDS[0].slug)
  const [modeId, setModeId] = useState('link')
  const card = getTeamCard(slug)
  const mode = MODES.find((m) => m.id === modeId)

  // /card#bowen 直接開啟該成員，方便各自加到主畫面
  useEffect(() => {
    const fromHash = getTeamCard(window.location.hash.slice(1))
    if (fromHash) setSlug(fromHash.slug)
  }, [])

  const pick = (next) => {
    setSlug(next)
    window.history.replaceState(null, '', `#${next}`)
  }

  return (
    <main className={styles.page}>
      <nav className={styles.tabs} aria-label="選擇成員">
        {TEAM_CARDS.map((c) => (
          <button key={c.slug} type="button" aria-pressed={c.slug === slug} onClick={() => pick(c.slug)}>
            {c.family}{c.given}
          </button>
        ))}
      </nav>
      <section className={styles.qrPanel}>
        <img className={styles.logo} src="/superb-lockup.svg" alt="超棒軟體 SuperB Software" />
        <h1 className={styles.name}>{card.nameEn}</h1>
        <p className={styles.role}><span>{card.family}{card.given}</span>{card.title}</p>
        <img className={styles.qr} src={`/card/${slug}-${modeId}.svg`} alt={`${card.nameEn} 的名片 QR Code`} />
        <p className={styles.hint}>{mode.hint}</p>
      </section>
      <div className={styles.tabs} role="group" aria-label="QR Code 類型">
        {MODES.map((m) => (
          <button key={m.id} type="button" aria-pressed={m.id === modeId} onClick={() => setModeId(m.id)}>{m.label}</button>
        ))}
      </div>
      <a className={styles.secondary} href={`/card/${slug}`}>看名片頁</a>
    </main>
  )
}
