'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import GetAppLink from './GetAppLink'
import styles from './GetAppBar.module.css'

/**
 * Download bar pinned to the bottom of the screen on phones (international
 * site). It appears once the visitor scrolls past the hero, so the store is
 * one tap away wherever they stop reading.
 */
export default function GetAppBar({ title, subtitle, button }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    // Step aside while a playable demo sits under the bar, or it covers the demo's buttons.
    const overDemo = () => ['try', 'pets'].some((id) => {
      const box = document.getElementById(id)?.getBoundingClientRect()
      return box && box.top < window.innerHeight && box.bottom > window.innerHeight - 90
    })
    const onScroll = () => setVisible(window.scrollY > 480 && !overDemo())
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <>
      <div className={styles.spacer} aria-hidden="true" />
      <div className={`${styles.bar} ${visible ? styles.visible : ''}`} aria-hidden={!visible}>
        <Image src="/app_icon.png" alt="" width={44} height={44} className={styles.icon} />
        <div className={styles.text}>
          <span className={styles.title}>{title}</span>
          <span className={styles.subtitle}>{subtitle}</span>
        </div>
        <GetAppLink location="sticky_bar" className={styles.button}>
          {button}
        </GetAppLink>
      </div>
    </>
  )
}
