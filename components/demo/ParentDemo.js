'use client'

import { useEffect, useId, useRef, useState } from 'react'
import Image from 'next/image'
import { Check, ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useLocale } from '@/components/LocaleProvider'
import { getParentDemo } from '@/data/parentDemo'
import { trackEvent } from '@/lib/analytics'
import DemoPhone from './DemoPhone'
import styles from './ParentDemo.module.css'

const TYPING_MS = 650

/**
 * 可以點的 LINE 聊天室：選一份報告，機器人回一組可以左右滑的卡片，
 * 跟家長在官方帳號裡看到的一樣。內容在 data/parentDemo.js，不連 LINE 也不打後端。
 * location 用來在分析裡分辨是哪一頁的 demo。
 */
export default function ParentDemo({ location }) {
  const { ui, reports } = getParentDemo(useLocale())
  const [currentId, setCurrentId] = useState(reports[0].id)
  // 進站先看到今日報告；第一次點之後才有「家長傳的訊息」
  const [asked, setAsked] = useState(false)
  const [typing, setTyping] = useState(false)
  const timer = useRef(null)
  const report = reports.find((r) => r.id === currentId)

  useEffect(() => () => clearTimeout(timer.current), [])

  const ask = (id) => {
    clearTimeout(timer.current)
    setCurrentId(id)
    setAsked(true)
    setTyping(true)
    timer.current = setTimeout(() => setTyping(false), TYPING_MS)
    trackEvent('parent_demo_report', { report: id, location })
  }

  return (
    <DemoPhone label={ui.regionLabel} screenClassName={styles.line}>
      <div className={styles.topBar}>
        <Image src="/demo/avatar.webp" alt="" width={32} height={32} className={styles.avatar} />
        <span className={styles.account}>{ui.accountName}</span>
        <span className={styles.sampleTag}>{ui.sampleTag}</span>
      </div>

      <div className={styles.chat}>
        <div className={styles.opening}>
          {asked
            ? <p className={styles.mine}>{report.command}</p>
            : <p className={styles.theirs}>{ui.greeting}</p>}
        </div>
        <div aria-live="polite" className={styles.reply}>
          {typing && (
            <p className={styles.typing}>
              <span className="visually-hidden">{ui.typing}</span>
              <i aria-hidden="true" /><i aria-hidden="true" /><i aria-hidden="true" />
            </p>
          )}
          {/* 三份報告疊在同一格，高度取最長的那份，切換時手機不會忽長忽短 */}
          {reports.map((r) => {
            const shown = !typing && r.id === currentId
            return (
              <div key={r.id} className={shown ? styles.shown : styles.hidden} inert={!shown}>
                <Carousel ui={ui} report={r} />
              </div>
            )
          })}
        </div>
      </div>

      <div className={styles.menu} role="group" aria-label={ui.menuLabel}>
        {reports.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={r.id === currentId}
            className={r.id === currentId ? styles.menuActive : undefined}
            onClick={() => ask(r.id)}
          >
            {r.command}
          </button>
        ))}
      </div>
    </DemoPhone>
  )
}

function Carousel({ ui, report }) {
  const trackRef = useRef(null)
  const [active, setActive] = useState(0)
  const count = report.cards.length

  const onScroll = () => {
    const el = trackRef.current
    const max = el.scrollWidth - el.clientWidth
    setActive(max > 0 ? Math.round((el.scrollLeft / max) * (count - 1)) : 0)
  }

  const go = (step) => {
    const el = trackRef.current
    const target = Math.min(count - 1, Math.max(0, active + step))
    const max = el.scrollWidth - el.clientWidth
    el.scrollTo({ left: (max * target) / (count - 1) })
  }

  return (
    <div className={styles.carousel}>
      <div ref={trackRef} className={styles.track} onScroll={onScroll} tabIndex={0} role="group" aria-label={report.alt}>
        {report.cards.map((card, i) => (
          <article key={i} className={styles.card}>
            <h3 className={styles.cardHead} style={{ background: card.color }}>{card.title}</h3>
            <div className={styles.cardBody}><CardBody ui={ui} card={card} /></div>
          </article>
        ))}
      </div>
      <div className={styles.controls}>
        <button type="button" onClick={() => go(-1)} disabled={active === 0} aria-label={ui.prev}>
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <span>{ui.swipe}　{active + 1}/{count}</span>
        <button type="button" onClick={() => go(1)} disabled={active === count - 1} aria-label={ui.next}>
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

function CardBody({ ui, card }) {
  switch (card.type) {
    case 'summary':
      return (
        <>
          <Image src="/demo/corgi-reading.webp" alt="" width={240} height={199} sizes="100px" className={styles.dog} />
          <p className={styles.headline}>{card.headline}</p>
          <Stats stats={card.stats} />
          <p className={styles.foot}>{card.foot}</p>
        </>
      )
    case 'week':
      return (
        <>
          <p className={styles.headline}>{card.headline}</p>
          <ul className={styles.week}>
            {card.days.map((d) => (
              <li key={d.day}>
                <b className={d.levels ? styles.lit : undefined}>{d.levels || '–'}</b>
                {d.day}
              </li>
            ))}
          </ul>
          <Stats stats={card.stats} />
          <p className={styles.foot}>{card.foot}</p>
        </>
      )
    case 'bars':
      return card.rows.map((r) => (
        <div key={r.name} className={styles.barRow}>
          <p><strong style={{ color: r.color }}>{r.name}</strong><span>{ui.levels(r.levels)}</span></p>
          <div className={styles.bar} aria-hidden="true">
            <i style={{ width: `${r.accuracy}%`, background: r.color }} />
          </div>
          <p className={styles.barNote}>{ui.accuracy(r.accuracy)}</p>
        </div>
      ))
    case 'tips':
      return <ol className={styles.tips}>{card.tips.map((tip) => <li key={tip}>{tip}</li>)}</ol>
    case 'points':
      return (
        <>
          <ul className={styles.points}>
            {card.rows.map((p) => (
              <li key={p.name}>
                <span className={styles.chip}>{p.subject}</span>
                <span className={styles.pointName}>{p.name}</span>
                <strong className={p.score < 5 ? styles.low : p.score < 8 ? styles.mid : styles.high}>{p.score}</strong>
              </li>
            ))}
          </ul>
          <p className={styles.barNote}>{ui.outOfTen}</p>
        </>
      )
    case 'mistakes':
      return (
        <>
          <Stats stats={card.stats} />
          <ul className={styles.points}>
            {card.rows.map((p) => (
              <li key={p.name}>
                <span className={styles.chip}>{p.subject}</span>
                <span className={styles.pointName}>{p.name}</span>
                <strong className={styles.low}>{ui.missed(p.count)}</strong>
              </li>
            ))}
          </ul>
          <p className={styles.insight}>{card.insight}</p>
        </>
      )
    case 'question':
      return <QuestionCard ui={ui} card={card} />
    default:
      return null
  }
}

function QuestionCard({ ui, card }) {
  const [open, setOpen] = useState(false)
  const helpId = useId()
  return (
    <>
      <p className={styles.qPoint}>{card.subject} · {card.point}</p>
      <p className={styles.qText}>{card.question}</p>
      <dl className={styles.answers}>
        <div className={styles.answerWrong}><dt><X size={15} aria-hidden="true" />{ui.picked}</dt><dd>{card.picked}</dd></div>
        <div className={styles.answerRight}><dt><Check size={15} aria-hidden="true" />{ui.correct}</dt><dd>{card.correct}</dd></div>
      </dl>
      <button
        type="button"
        className={styles.helpButton}
        aria-expanded={open}
        aria-controls={helpId}
        onClick={() => setOpen(!open)}
      >
        {open ? ui.hideHelp : ui.showHelp}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id={helpId} hidden={!open} className={styles.help}>
        <p><strong>{ui.explanation}</strong>{card.explanation}</p>
        <div className={styles.actions}>
          <strong>{ui.actions}</strong>
          <ul>{card.actions.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      </div>
    </>
  )
}

function Stats({ stats }) {
  return (
    <ul className={styles.stats}>
      {stats.map((s) => (
        <li key={s.label}>
          <strong style={{ color: s.color }}>{s.value}</strong>
          <span>{s.label}</span>
          {s.delta && <em>{s.delta}</em>}
        </li>
      ))}
    </ul>
  )
}
