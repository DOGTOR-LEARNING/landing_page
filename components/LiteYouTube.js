'use client'

import { useEffect, useRef, useState } from 'react'
import { trackEvent } from '@/lib/analytics'
import styles from './LiteYouTube.module.css'

// 先只放縮圖，點了才換成 iframe。一頁有很多支影片時，不會一開始就載入一堆 YouTube 播放器。
// 有給 autoplayDelay（毫秒）就在進頁後自動播放；瀏覽器不允許有聲音的自動播放，所以自動播放時先靜音。
// 給 autoplayInView 則是捲到看得見才（靜音）自動播放，適合放在頁面中段的影片。
export default function LiteYouTube({ id, title, vertical, playLabel, autoplayDelay, autoplayInView }) {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const posterRef = useRef(null)
  const ratioClass = vertical ? styles.vertical : styles.wide

  useEffect(() => {
    if (autoplayDelay == null || playing) return
    const timer = setTimeout(() => {
      setMuted(true)
      setPlaying(true)
      trackEvent('video_autoplay', { youtube_id: id })
    }, autoplayDelay)
    return () => clearTimeout(timer)
  }, [autoplayDelay, id, playing])

  useEffect(() => {
    if (!autoplayInView || playing || !posterRef.current) return
    // 使用者要求減少動態時，留給他自己按播放
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setMuted(true)
      setPlaying(true)
      trackEvent('video_autoplay', { youtube_id: id })
    }, { threshold: 0.5 })
    observer.observe(posterRef.current)
    return () => observer.disconnect()
  }, [autoplayInView, id, playing])

  if (playing) {
    return (
      <div className={`${styles.frame} ${ratioClass}`}>
        <iframe
          src={`https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1${muted ? '&mute=1' : ''}`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className={styles.iframe}
        />
      </div>
    )
  }

  return (
    <button
      ref={posterRef}
      type="button"
      className={`${styles.frame} ${ratioClass} ${styles.poster}`}
      onClick={() => { setPlaying(true); trackEvent('video_play', { youtube_id: id }) }}
      aria-label={`${playLabel}：${title}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
        alt=""
        loading="lazy"
        className={styles.thumb}
      />
      <span className={styles.playIcon} aria-hidden="true" />
    </button>
  )
}
