'use client'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import styles from '../admin.module.css'
import page from './todos.module.css'
import AreaTag from './AreaTag'
import { KINDS, SPANS, addDays, daysBetween, dueText, lanes, md, place, range } from './timeline.mjs'

const STATUS = { todo: '待辦', doing: '進行中', done: '完成' }
const PRIORITY = { high: '高', low: '低' }
const HIDDEN_KEY = 'todoTimelineHidden'
const TIP_WIDTH = 280

export default function Timeline({ todos, today, name, onOpen, onShowNoDue, areas = [] }) {
  const [weeks, setWeeks] = useState(4)
  const [offset, setOffset] = useState(0)
  const [hidden, setHidden] = useState(() => new Set())
  const [tip, setTip] = useState(null)
  useEffect(() => {
    try { setHidden(new Set(JSON.parse(localStorage.getItem(HIDDEN_KEY) || '[]'))) } catch {}
  }, [])
  const toggle = k => setHidden(h => {
    const next = new Set(h)
    next.has(k) ? next.delete(k) : next.add(k)
    try { localStorage.setItem(HIDDEN_KEY, JSON.stringify([...next])) } catch {}
    return next
  })
  const r = range(today, weeks, offset)
  const shown = todos.filter(t => t.status !== 'cancelled')
  const groups = lanes(shown, name, today)
  const counts = Object.fromEntries(KINDS.map(([k]) => [k, 0]))
  const noDue = shown.filter(t => t.status !== 'done' && !t.due_date).length
  let outside = 0
  const cols = { gridTemplateColumns: `repeat(${r.days}, minmax(0, 1fr))` }
  const track = { backgroundSize: `calc(100% * 7 / ${r.days}) 100%` }
  const todayAt = daysBetween(r.start, today)
  const mondays = Array.from({ length: weeks }, (_, i) => addDays(r.start, i * 7))
  const rows = groups.map(g => {
    const items = g.items.map(({ todo: t, bar, kind }) => ({ t, bar, kind, at: place(bar, r) }))
      .filter(i => i.at || (outside++, false))
      .filter(i => (counts[i.kind]++, !hidden.has(i.kind)))
    return { ...g, items }
  }).filter(g => g.items.length)

  return <div className={page.timelineWrap}>
    <div className={page.timelineControls}>
      <button className={page.notionChip} onClick={() => setOffset(o => o - Math.max(1, weeks >> 2))} aria-label="往前"><ChevronLeft size={14} /></button>
      <button className={page.notionChip} onClick={() => setOffset(0)}>今天</button>
      <button className={page.notionChip} onClick={() => setOffset(o => o + Math.max(1, weeks >> 2))} aria-label="往後"><ChevronRight size={14} /></button>
      <span className={page.timelineRange}>{md(r.start)} – {md(r.end)}</span>
      <div className={styles.langTabs}>{SPANS.map(([value, label]) => <button key={value} className={`${styles.langTab} ${weeks === value ? styles.langTabActive : ''}`} onClick={() => setWeeks(value)}>{label}</button>)}</div>
      <span className={page.timelineLegend}>
        {KINDS.map(([k, label]) => <button key={k} className={`${page.legendToggle} ${hidden.has(k) ? page.legendOff : ''}`} onClick={() => toggle(k)}
          aria-pressed={!hidden.has(k)} title={hidden.has(k) ? `顯示${label}` : `隱藏${label}`}><i className={KIND_CLASS[k]} />{label}<b>{counts[k]}</b></button>)}
        <span className={page.legendNote}><i className={page.tlGuess} />開始日未設（用建立日）</span>
        <span className={page.legendNote}><i className={page.tlGuessEnd} />期限未設（先算 7 天）</span>
      </span>
    </div>
    <div className={page.timeline}>
      <div className={page.tlHead}>
        <div className={page.tlLabel} />
        <div className={page.tlScale} style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>{mondays.map(d => <span key={d}>{md(d)}</span>)}</div>
      </div>
      {rows.map(g => <div key={g.key} className={page.tlLane}>
        <div className={page.tlLaneName}>{g.name}<span className={styles.countBadge}>{g.items.length}</span></div>
        {g.items.map(({ t, bar, kind, at }) => {
          const end = at.left + at.span
          const outsideLabel = !at.cutRight && end + 4 <= r.days
          const due = <span className={`${page.tlDue} ${kind === 'late' ? page.tlDueLate : ''}`}>{t.status === 'done' ? '✓ ' : ''}{md(bar.end)}</span>
          const hover = { onMouseEnter: e => setTip({ t, bar, kind, name: g.name, x: e.clientX, y: e.clientY }), onMouseMove: e => setTip(p => p && { ...p, x: e.clientX, y: e.clientY }), onMouseLeave: () => setTip(null) }
          return <div key={t.id} className={`${page.tlRow} ${tip?.t.id === t.id ? page.tlRowHover : ''}`}>
            <button className={page.tlLabel} onClick={() => onOpen(t)} {...hover}><AreaTag areas={areas} id={t.area_id} /><span className={page.id}>#{t.id}</span> {t.title}</button>
            <div className={page.tlTrack} style={{ ...cols, ...track }}>
              {todayAt >= 0 && todayAt < r.days && <span className={page.tlToday} style={{ left: `calc(100% * ${todayAt + 0.5} / ${r.days})` }} />}
              <button className={`${page.tlBar} ${KIND_CLASS[kind]} ${bar.guessedStart ? page.tlGuess : ''} ${bar.guessedEnd ? page.tlGuessEnd : ''} ${at.cutLeft ? page.tlCutLeft : ''} ${at.cutRight ? page.tlCutRight : page.tlEnd}`}
                style={{ gridColumn: `${at.left + 1} / span ${at.span}`, gridRow: 1 }} onClick={() => onOpen(t)} {...hover}>
                <span className={page.tlTitle}>{at.span > 2 ? t.title : ''}</span>{!outsideLabel && !at.cutRight && due}
              </button>
              {outsideLabel && <span className={page.tlDueOut} style={{ gridColumn: `${end + 1} / span 4`, gridRow: 1 }}>{due}</span>}
            </div>
          </div>
        })}
      </div>)}
      {!rows.length && <p className={page.empty}>這段時間沒有排到期限的待辦。</p>}
    </div>
    <p className={page.focusHint}>
      {noDue > 0 && <>有 <button className={page.linkButton} onClick={onShowNoDue}>{noDue} 件沒設期限</button>，先畫成 7 天（右端虛線）。</>}
      {outside > 0 && <> {outside} 件不在這段時間內，用左右箭頭移動。</>}
      <span className={page.dragTip}>長條從開始日畫到期限，右邊的日期就是期限；滑過看細節，點一下編輯。圖例可以點來隱藏或顯示。</span>
    </p>
    {tip && <Tip {...tip} today={today} />}
  </div>
}

const KIND_CLASS = { late: page.tlLate, doing: page.tlDoing, todo: page.tlTodo, done: page.tlDone }
const KIND_LABEL = Object.fromEntries(KINDS)

// A card that follows the mouse: what the bar means at a glance.
export function Tip({ t, bar, kind, name, x, y, today }) {
  const vw = typeof window === 'undefined' ? 1200 : window.innerWidth
  const vh = typeof window === 'undefined' ? 800 : window.innerHeight
  const left = x + 16 + TIP_WIDTH > vw ? x - 16 - TIP_WIDTH : x + 16
  const top = Math.min(y + 16, vh - 190)
  const days = daysBetween(bar.start, bar.end) + 1
  return <div className={page.tlTip} style={{ left, top, width: TIP_WIDTH }} role="tooltip">
    <div className={page.tlTipTop}>
      <span className={`${page.tlTipKind} ${KIND_CLASS[kind]}`}>{kind === 'late' ? `${STATUS[t.status]}・逾期` : KIND_LABEL[kind]}</span>
      <span className={page.id}>#{t.id}</span>
      {PRIORITY[t.priority] && <span className={page.tlTipMeta}>{PRIORITY[t.priority]}優先</span>}
      {t.estimate_points ? <span className={page.tlTipMeta}>{t.estimate_points} 小時</span> : null}
    </div>
    <div className={page.tlTipTitle}>{t.title}</div>
    <div className={`${page.tlTipDue} ${kind === 'late' ? page.tlDueLate : ''}`}>{dueText(t, bar, today)}</div>
    <div className={page.tlTipDates}>
      <span><small>開始</small>{md(bar.start)}{bar.guessedStart && <em>（建立日）</em>}</span>
      <span className={page.tlTipArrow}>→</span>
      <span><small>{t.due_date ? '期限' : t.status === 'done' ? '完成' : '預設結束'}</small>{md(bar.end)}{bar.guessedEnd && <em>（未設期限）</em>}</span>
      <span className={page.tlTipSpan}>共 {days} 天</span>
    </div>
    <div className={page.tlTipFoot}>{name} · 點一下編輯</div>
  </div>
}
