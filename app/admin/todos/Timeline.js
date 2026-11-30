'use client'
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import styles from '../admin.module.css'
import page from './todos.module.css'
import { SPANS, addDays, daysBetween, lanes, place, range } from './timeline.mjs'

const STATUS = { todo: '待辦', doing: '進行中', done: '完成' }
const md = day => `${Number(day.slice(5, 7))}/${Number(day.slice(8))}`

export default function Timeline({ todos, today, name, onOpen, onShowNoDue }) {
  const [weeks, setWeeks] = useState(8)
  const [offset, setOffset] = useState(0)
  const r = range(today, weeks, offset)
  const shown = todos.filter(t => t.status !== 'cancelled')
  const groups = lanes(shown, name)
  const noDue = shown.filter(t => t.status !== 'done' && !t.due_date).length
  let outside = 0
  const cols = { gridTemplateColumns: `repeat(${r.days}, minmax(0, 1fr))` }
  const track = { backgroundSize: `calc(100% * 7 / ${r.days}) 100%` }
  const todayAt = daysBetween(r.start, today)
  const mondays = Array.from({ length: weeks }, (_, i) => addDays(r.start, i * 7))
  const rows = groups.map(g => {
    const items = g.items.map(({ todo: t, bar }) => ({ t, bar, at: place(bar, r) })).filter(i => i.at || (outside++, false))
    return { ...g, items }
  }).filter(g => g.items.length)

  return <div className={page.timelineWrap}>
    <div className={page.timelineControls}>
      <button className={page.notionChip} onClick={() => setOffset(o => o - Math.max(1, weeks >> 2))} aria-label="往前"><ChevronLeft size={14} /></button>
      <button className={page.notionChip} onClick={() => setOffset(0)}>今天</button>
      <button className={page.notionChip} onClick={() => setOffset(o => o + Math.max(1, weeks >> 2))} aria-label="往後"><ChevronRight size={14} /></button>
      <span className={page.timelineRange}>{md(r.start)} – {md(r.end)}</span>
      <div className={styles.langTabs}>{SPANS.map(([value, label]) => <button key={value} className={`${styles.langTab} ${weeks === value ? styles.langTabActive : ''}`} onClick={() => setWeeks(value)}>{label}</button>)}</div>
      <span className={page.timelineLegend}><i className={page.tlTodo} />待辦<i className={page.tlDoing} />進行中<i className={page.tlDone} />完成<i className={page.tlLate} />逾期<i className={page.tlGuess} />開始日未設（用建立日）</span>
    </div>
    <div className={page.timeline}>
      <div className={page.tlHead}>
        <div className={page.tlLabel} />
        <div className={page.tlScale} style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>{mondays.map(d => <span key={d}>{md(d)}</span>)}</div>
      </div>
      {rows.map(g => <div key={g.key} className={page.tlLane}>
        <div className={page.tlLaneName}>{g.name}<span className={styles.countBadge}>{g.items.length}</span></div>
        {g.items.map(({ t, bar, at }) => {
          const late = t.status !== 'done' && t.due_date && t.due_date < today
          const kind = late ? page.tlLate : t.status === 'done' ? page.tlDone : t.status === 'doing' ? page.tlDoing : page.tlTodo
          const tip = `#${t.id} ${t.title}\n${STATUS[t.status] || ''} · 開始 ${md(bar.start)}${bar.guessedStart ? '（未設，用建立日）' : ''} · ${t.due_date ? `期限 ${md(t.due_date)}` : `完成 ${md(bar.end)}`}`
          return <div key={t.id} className={page.tlRow}>
            <button className={page.tlLabel} onClick={() => onOpen(t)} title={tip}><span className={page.id}>#{t.id}</span> {t.title}</button>
            <div className={page.tlTrack} style={{ ...cols, ...track }}>
              {todayAt >= 0 && todayAt < r.days && <span className={page.tlToday} style={{ left: `calc(100% * ${todayAt + 0.5} / ${r.days})` }} />}
              <button className={`${page.tlBar} ${kind} ${bar.guessedStart ? page.tlGuess : ''} ${at.cutLeft ? page.tlCutLeft : ''} ${at.cutRight ? page.tlCutRight : ''}`}
                style={{ gridColumn: `${at.left + 1} / span ${at.span}` }} onClick={() => onOpen(t)} title={tip}>{at.span > 2 ? t.title : ''}</button>
            </div>
          </div>
        })}
      </div>)}
      {!rows.length && <p className={page.empty}>這段時間沒有排到期限的待辦。</p>}
    </div>
    <p className={page.focusHint}>
      {noDue > 0 && <>有 <button className={page.linkButton} onClick={onShowNoDue}>{noDue} 件沒設期限</button>，不在時間軸上。</>}
      {outside > 0 && <> {outside} 件不在這段時間內，用左右箭頭移動。</>}
      <span className={page.dragTip}>長條從開始日畫到期限；點長條或標題可以編輯。</span>
    </p>
  </div>
}
