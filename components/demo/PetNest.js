'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { trackEvent } from '@/lib/analytics'
import styles from './PetNest.module.css'
import KeepWords from '@/components/KeepWords'

const FULL = 5
const PETS = [
  { id: 'red_panda', nameKey: 'pet2', start: 3 },
  { id: 'doudou', nameKey: 'pet1', start: 2 },
]

/**
 * 首頁的寵物窩：App 裡真的房間與寵物，點寵物會跳，按「餵食」飽足度加一格。
 * 兩個市場共用，文案由呼叫端給。
 */
export default function PetNest({ id, copy }) {
  const [selected, setSelected] = useState('doudou')
  const [fullness, setFullness] = useState(() => Object.fromEntries(PETS.map((p) => [p.id, p.start])))
  // 每次互動換一個 key，讓跳躍與愛心動畫重播
  const [pulse, setPulse] = useState({ id: null, n: 0, icon: '❤️' })
  const tracked = useRef(false)

  const react = (petId, icon) => setPulse((p) => ({ id: petId, n: p.n + 1, icon }))
  const track = (action) => {
    if (tracked.current) return
    tracked.current = true
    trackEvent('pet_nest_demo', { action })
  }

  const feed = () => {
    setFullness((f) => ({ ...f, [selected]: Math.min(FULL, f[selected] + 1) }))
    react(selected, '🦴')
    track('feed')
  }

  const pet = PETS.find((p) => p.id === selected)
  const isFull = fullness[selected] >= FULL

  return (
    <section id={id} className={styles.section}>
      <div className={`container ${styles.layout}`}>
        <div className={styles.copy}>
          <h2><KeepWords>{copy.title}</KeepWords></h2>
          <p>{copy.desc}</p>
        </div>
        <div className={styles.nest} role="region" aria-label={copy.label}>
          <div className={styles.room}>
            <Image src="/demo/nest-room.webp" alt="" fill sizes="(max-width: 859px) 100vw, 680px" className={styles.roomBg} />
            {PETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`${styles.pet} ${styles[p.id]}`}
                aria-label={copy[p.nameKey]}
                aria-pressed={selected === p.id}
                onClick={() => { setSelected(p.id); react(p.id, '❤️'); track('tap') }}
              >
                <span key={pulse.id === p.id ? pulse.n : 0} className={pulse.id === p.id ? styles.hop : undefined}>
                  <picture>
                    <source media="(prefers-reduced-motion: reduce)" srcSet={`/demo/pet-${p.id}.webp`} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/demo/pet-${p.id}-anim.webp`} alt="" width={320} height={320} loading="lazy" />
                  </picture>
                </span>
                {pulse.id === p.id && <i key={`i${pulse.n}`} className={styles.float} aria-hidden="true">{pulse.icon}</i>}
              </button>
            ))}
          </div>
          <div className={styles.panel}>
            <p className={styles.name}>{copy[pet.nameKey]}</p>
            <p className={styles.fullness}>
              <span>{copy.fullness}</span>
              <span className={styles.bar} aria-hidden="true">
                {Array.from({ length: FULL }, (_, i) => <i key={i} className={i < fullness[selected] ? styles.on : undefined} />)}
              </span>
              <b aria-live="polite">{fullness[selected]} / {FULL}</b>
            </p>
            <button type="button" className={styles.feed} disabled={isFull} onClick={feed}>
              <Image src="/demo/kibble.webp" alt="" width={30} height={30} />
              {isFull ? copy.full : copy.feed}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
