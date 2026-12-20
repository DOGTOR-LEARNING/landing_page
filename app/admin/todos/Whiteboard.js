'use client'
import { useEffect, useId, useRef, useState } from 'react'
import { Archive, ChevronRight, Flame, GripVertical, Plus, Sparkles, X } from 'lucide-react'
import styles from '../admin.module.css'
import wb from './whiteboard.module.css'
import Avatar from './Avatar'
import Topics from './Topics'
import { stepOwners, stepProgress } from './steps.mjs'
import { isOverdue } from './filters.mjs'
import { AREA_STYLE, GROUP_W, MAX_STICKIES, byCategory, byRank, categoriesOf, columns, groupHeight, isIdle, groupStats, hotCategories, layout, peopleIn, tilt, titleSize, topAreas } from './whiteboard.mjs'

const EMPTY = { doing: [], todo: [], done: [], week: [], heat: 0, rank: 0 }
const DROP_STATUS = [['todo', '待辦'], ['doing', '進行中'], ['done', '完成']]
const shortDate = d => d.slice(5).replace('-', '/')

// The to-do board as a company whiteboard: three areas, the categories in each written
// on the board, and every to-do in progress as a sticky note. Drag a sticky onto another
// category to refile it, or onto the tray at the bottom to change its status. Categories
// are ordered by importance and heat; drag one by its handle to move it into another area.
// `base` is the board's API (Dogtor's by default; the 飯糰 board passes its own), and
// `ai` says whether an AI files unclassified to-dos on this board.
export default function Whiteboard({ todos, areas, setAreas, colors, canManage, today, api, send, me, onOpen, onNew, onSchedule, onPatchTodo, onMessage, base = '/api/admin/todos', ai = true }) {
  const hotTitleId = useId()
  const [now] = useState(() => Date.now())
  const [drawer, setDrawer] = useState(null) // a category id, or 'none' for the unclassified pile
  const [dragTodo, setDragTodo] = useState(null)
  const [dropOn, setDropOn] = useState(null)
  const [moving, setMoving] = useState(null) // { id, dx, dy } while a category is dragged
  const [adding, setAdding] = useState(null) // the area a new category is being typed into
  const [widths, setWidths] = useState({})
  const canvases = useRef({})

  useEffect(() => {
    const observer = new ResizeObserver(entries => setWidths(w => {
      const next = { ...w }
      for (const e of entries) next[e.target.dataset.area] = Math.round(e.contentRect.width)
      return next
    }))
    Object.values(canvases.current).forEach(el => el && observer.observe(el))
    return () => observer.disconnect()
  }, [areas.length])

  const grouped = byCategory(todos.filter(t => t.status !== 'cancelled'), areas)
  const stats = new Map([...grouped].map(([key, list]) => [key, groupStats(list, now, today)]))
  const statsOf = id => stats.get(id) || EMPTY
  const tops = topAreas(areas)
  const hot = hotCategories(areas, stats)
  const unclassified = statsOf(null)
  const unclassifiedOpen = unclassified.doing.length + unclassified.todo.length
  const areaById = new Map(areas.map(a => [a.id, a]))
  const topOf = cat => areaById.get(cat?.parent_id)

  function startDrag(e, t) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', String(t.id))
    setDragTodo(t)
  }
  const endDrag = () => { setDragTodo(null); setDropOn(null) }
  const dropTarget = (key, accepts, patch) => canManage && dragTodo && accepts ? {
    onDragOver: e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDropOn(key) },
    onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) setDropOn(d => d === key ? null : d) },
    onDrop: e => { e.preventDefault(); const t = dragTodo; endDrag(); onPatchTodo(t, patch) },
  } : {}

  async function saveArea(id, fields, quiet) {
    const before = areas
    setAreas(list => list.map(a => a.id === id ? { ...a, ...fields } : a))
    try {
      const fresh = (await send(`${base}/areas/${id}`, 'PATCH', fields)).data
      setAreas(list => list.map(a => a.id === id ? fresh : a))
      if (!quiet) onMessage('分類已更新')
      return true
    } catch (err) { setAreas(before); onMessage(err.message); return false }
  }

  async function addCategory(parentId, name) {
    try {
      const fresh = (await send(`${base}/areas`, 'POST', { parent_id: parentId, name })).data
      setAreas(list => [...list, fresh])
      setAdding(null)
    } catch (err) { onMessage(err.message) }
  }

  // Dragging a category by its handle: pointer events, so it does not fight the stickies' native drag.
  function grabCategory(e, cat) {
    if (!canManage || e.button !== 0) return
    const groupEl = e.currentTarget.closest(`.${wb.group}`)
    // On a narrow screen the categories flow in a grid and cannot be placed freely.
    if (getComputedStyle(groupEl).position === 'static') { setDrawer(cat.id); return }
    e.preventDefault()
    const start = { x: e.clientX, y: e.clientY }
        let moved = false
    const onMove = ev => {
      const dx = ev.clientX - start.x, dy = ev.clientY - start.y
      if (!moved && Math.hypot(dx, dy) < 4) return
      moved = true
      setMoving({ id: cat.id, dx, dy })
    }
    const onUp = ev => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      setMoving(null)
      if (!moved) { setDrawer(cat.id); return }
      // Land in whichever area the pointer is over; outside every area, stay in the current one.
      const target = tops.find(top => {
        const r = canvases.current[top.id]?.getBoundingClientRect()
        return r && ev.clientX >= r.left && ev.clientX <= r.right
      }) || topOf(cat)
      // The board orders categories itself (most important on top), so a drop only changes the area.
      if (target.id !== cat.parent_id) saveArea(cat.id, { parent_id: target.id })
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const sticky = (t, style) => {
    const overdue = isOverdue(t, today)
    return <button type="button" key={t.id} className={`${wb.sticky} ${t.status === 'todo' ? wb.stickyTodo : ''}`} draggable={canManage}
      style={{ background: style.sticky, color: style.stickyInk, transform: `rotate(${tilt(t.id)}deg)` }}
      onDragStart={e => startDrag(e, t)} onDragEnd={endDrag} onClick={e => { e.stopPropagation(); onOpen(t) }} title={t.title}>
      <span className={wb.stickyTitle}>{t.title}</span>
      <span className={wb.stickyFoot}>
        <span className={wb.stickyPeople}>{t.steps?.length > 0
          ? <><span className={wb.stickyOwners}>{stepOwners(t.steps).map(p => <Avatar key={p.id} assignee={p} colors={colors} size={20} />)}</span>
            <span className={wb.stickySteps} title="完成的格數／全部">{stepProgress(t.steps)}</span></>
          : <Avatar assignee={t.assignee} colors={colors} size={20} />}</span>
        {t.due_date && <span className={overdue ? wb.late : ''}>{shortDate(t.due_date)}</span>}
      </span>
    </button>
  }

  if (!tops.length) return <p className={styles.emptyState}>正在載入白板…</p>

  return <div className={wb.wrap}>
    {hot.length > 0 && <section className={wb.hot} aria-labelledby={hotTitleId}>
      <h2 id={hotTitleId} className={wb.hotLabel}><Flame size={15} aria-hidden="true" />本週主力方向</h2>
      <div className={wb.hotList}>
        {hot.map(cat => {
          const top = topOf(cat)
          const style = AREA_STYLE[top?.key] || AREA_STYLE.dogtor
          const s = statsOf(cat.id)
          const people = peopleIn([...s.doing, ...s.todo]).length
          const summary = [people && `${people} 人`, s.doing.length && `${s.doing.length} 件進行中`, s.done.length && `本週完成 ${s.done.length}`].filter(Boolean).join(' · ')
          return <button key={cat.id} type="button" className={wb.hotChip} onClick={() => setDrawer(cat.id)}>
            <span className={wb.hotDetails}>
              <span className={wb.hotArea} style={{ color: style.ink }}>{top?.name}</span>
              <strong>{cat.name}</strong>
              <span className={wb.hotStats}>{summary}</span>
            </span>
            <ChevronRight size={17} className={wb.hotChevron} aria-hidden="true" />
          </button>
        })}
      </div>
    </section>}

    <div className={wb.board}>
      {tops.map(top => {
        const style = AREA_STYLE[top.key] || AREA_STYLE.dogtor
        const all = categoriesOf(areas, top.id)
        // Keep a category on the board while a sticky is being dragged out of it, so the drop has somewhere to go back to.
        const cats = all.filter(c => !isIdle(statsOf(c.id)) || dragTodo?.area_id === c.id).sort(byRank(statsOf))
        const idle = all.filter(c => !cats.includes(c))
        const width = widths[top.id] || GROUP_W
        const { groupW } = columns(width)
        const pos = layout(cats, statsOf, width)
        const height = Math.max(cats.length ? 260 : 40, ...cats.map(c => pos.get(c.id).y + groupHeight(statsOf(c.id)) + 30))
        const openCount = all.reduce((n, c) => n + statsOf(c.id).doing.length + statsOf(c.id).todo.length, 0)
        return <section key={top.id} className={wb.zone} style={{ background: style.tint }}>
          <header className={wb.zoneHead}>
            <h2 style={{ color: style.ink }}>{top.name}</h2>
            <span className={wb.zoneCount}>{openCount} 件未完成</span>
            {canManage && (adding === top.id
              ? <form className={wb.addForm} onSubmit={e => { e.preventDefault(); const name = e.currentTarget.name.value.trim(); if (name) addCategory(top.id, name) }}>
                <input name="name" autoFocus maxLength={20} placeholder="新分類名稱" className={styles.input} onKeyDown={e => e.key === 'Escape' && setAdding(null)} />
                <button className={styles.btnPrimary}>新增</button>
                <button type="button" className={wb.iconBtn} onClick={() => setAdding(null)} aria-label="取消"><X size={14} /></button>
              </form>
              : <button type="button" className={wb.iconBtn} onClick={() => setAdding(top.id)} title="新增分類" aria-label={`在${top.name}新增分類`}><Plus size={16} /></button>)}
          </header>
          <div className={wb.canvas} ref={el => { canvases.current[top.id] = el }} data-area={top.id} style={{ minHeight: height }}>
            {cats.map(cat => {
              const s = statsOf(cat.id)
              const p = pos.get(cat.id)
              const drag = moving?.id === cat.id ? moving : null
              const quiet = s.heat === 0
              const lateCount = s.todo.filter(t => isOverdue(t, today)).length + s.doing.filter(t => isOverdue(t, today)).length
              const people = peopleIn([...s.doing, ...s.todo])
              const target = dropTarget(cat.id, dragTodo?.area_id !== cat.id, { area_id: cat.id })
              return <div key={cat.id} className={`${wb.group} ${dropOn === cat.id ? wb.dropping : ''} ${drag ? wb.lifted : ''}`}
                style={{ left: p.x, top: p.y, width: groupW, transform: drag ? `translate(${drag.dx}px, ${drag.dy}px)` : undefined }} {...target}>
                <div className={wb.groupHead} onPointerDown={e => grabCategory(e, cat)} onClick={() => !canManage && setDrawer(cat.id)}>
                  {canManage && <GripVertical size={14} className={wb.grip} />}
                  <h3 className={quiet ? wb.quietTitle : ''} style={{ fontSize: titleSize(s.heat) }}>{cat.name}</h3>
                  {s.heat >= 4 && <Flame size={14} className={wb.flame} />}
                  {cat.created_by_ai && <span className={wb.aiMade} title="AI 建立的分類"><Sparkles size={12} /></span>}
                </div>
                {s.week.length > 0 && <div className={wb.stickies}>{s.week.slice(0, MAX_STICKIES).map(t => sticky(t, style))}</div>}
                {s.week.length > MAX_STICKIES && <button type="button" className={wb.more} onClick={() => setDrawer(cat.id)}>＋{s.week.length - MAX_STICKIES} 張本週任務</button>}
                <button type="button" className={wb.foot} onClick={() => setDrawer(cat.id)}>
                  {s.doing.length + s.todo.length > s.week.length ? <span>{s.week.length ? '還有 ' : ''}{s.doing.length + s.todo.length - s.week.length} 件不在本週</span> : !s.week.length && <span className={wb.soft}>沒有未完成的事</span>}
                  {lateCount > 0 && <span className={wb.late}>{lateCount} 件逾期</span>}
                  {quiet && s.todo.length > 0 && <span className={wb.soft}>沒人在做</span>}
                  {people.length > 0 && <span className={wb.people}>{people.slice(0, 3).map(a => <Avatar key={a.id} assignee={a} colors={colors} size={20} />)}</span>}
                </button>
              </div>
            })}
          </div>
          {idle.length > 0 && <div className={wb.idle}>
            <span className={wb.soft}>目前沒事的分類</span>
            {idle.map(cat => <button key={cat.id} type="button" className={`${wb.idleTag} ${dropOn === cat.id ? wb.dropping : ''}`}
              onClick={() => setDrawer(cat.id)} {...dropTarget(cat.id, true, { area_id: cat.id })}>{cat.name}</button>)}
          </div>}
        </section>
      })}
    </div>

    {(unclassifiedOpen > 0 || dragTodo) && <button type="button" className={`${wb.pile} ${dropOn === 'none' ? wb.dropping : ''}`} onClick={() => setDrawer('none')}
      {...dropTarget('none', dragTodo && dragTodo.area_id != null, { area_id: null })}>
      <Sparkles size={15} />未分類 {unclassifiedOpen} 件{unclassifiedOpen > 0 && <span className={wb.soft}>{ai ? ' · AI 會自動分類，也可以拖到白板上' : ' · 拖到白板上的分類，或打開任務選分類'}</span>}
    </button>}

    <Topics api={api} send={send} me={me} canManage={canManage} colors={colors} onSchedule={onSchedule} onMessage={onMessage} base={base} />

    {dragTodo && <div className={wb.tray} aria-label="拖到這裡改狀態">
      {DROP_STATUS.map(([status, label]) => <div key={status} className={`${wb.trayTarget} ${dropOn === status ? wb.dropping : ''}`}
        {...dropTarget(status, dragTodo.status !== status, { status })}>{label}</div>)}
    </div>}

    {drawer != null && <Drawer key={drawer} id={drawer} areas={areas} tops={tops} stats={drawer === 'none' ? unclassified : statsOf(drawer)}
      colors={colors} canManage={canManage} today={today} onClose={() => setDrawer(null)} onOpen={onOpen} onNew={onNew}
      onSave={saveArea} startDrag={startDrag} endDrag={endDrag} ai={ai} />}
  </div>
}

function Drawer({ id, areas, tops, stats, colors, canManage, today, onClose, onOpen, onNew, onSave, startDrag, endDrag, ai }) {
  const cat = id === 'none' ? null : areas.find(a => a.id === id)
  const [form, setForm] = useState(() => ({ name: cat?.name || '', description: cat?.description || '', parent_id: cat?.parent_id }))
  if (id !== 'none' && !cat) return null
  const top = cat && areas.find(a => a.id === cat.parent_id)
  const style = AREA_STYLE[top?.key] || { ink: 'var(--ws-text)' }
  const dirty = cat && (form.name !== cat.name || form.description !== (cat.description || '') || form.parent_id !== cat.parent_id)
  const row = t => <li key={t.id} draggable={canManage} onDragStart={e => startDrag(e, t)} onDragEnd={endDrag} onClick={() => onOpen(t)}>
    <Avatar assignee={t.assignee} colors={colors} size={22} />
    <span className={wb.rowTitle}>{t.title}</span>
    {t.due_date && <span className={isOverdue(t, today) ? wb.late : wb.soft}>{shortDate(t.due_date)}</span>}
  </li>
  const sections = [['進行中', stats.doing], ['待辦', stats.todo], ['本週完成', stats.done]]
  return <aside className={wb.drawer} aria-label="分類詳情">
    <button type="button" className={styles.modalClose} onClick={onClose} aria-label="關閉"><X size={18} /></button>
    {cat ? <>
      <p className={wb.drawerArea} style={{ color: style.ink }}>{top?.name}</p>
      {canManage ? <form className={wb.drawerForm} onSubmit={async e => {
        e.preventDefault()
        const fields = {}
        if (form.name.trim() !== cat.name) fields.name = form.name.trim()
        if (form.description !== (cat.description || '')) fields.description = form.description
        if (form.parent_id !== cat.parent_id) fields.parent_id = form.parent_id
        if (Object.keys(fields).length) await onSave(cat.id, fields)
      }}>
        <input className={`${styles.input} ${wb.drawerName}`} value={form.name} maxLength={20} required onChange={e => setForm({ ...form, name: e.target.value })} aria-label="分類名稱" />
        <textarea className={styles.textarea} rows={2} maxLength={300} value={form.description} placeholder={ai ? '什麼樣的任務該放進來？AI 分類時會照這段說明。' : '什麼樣的任務該放進來？'} onChange={e => setForm({ ...form, description: e.target.value })} aria-label="分類說明" />
        <div className={wb.drawerRow}>
          <select className={styles.input} value={form.parent_id} onChange={e => setForm({ ...form, parent_id: Number(e.target.value) })} aria-label="所屬大區塊">
            {tops.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          {dirty && <button className={styles.btnPrimary}>儲存</button>}
        </div>
      </form> : <><h2 className={wb.drawerTitle}>{cat.name}</h2>{cat.description && <p className={styles.hint}>{cat.description}</p>}</>}
    </> : <>
      <h2 className={wb.drawerTitle}>未分類</h2>
      <p className={styles.hint}>{ai ? 'AI 會照每個分類的說明自動分類。也可以' : '可以'}把任務拖到白板上的分類，或打開任務選分類。</p>
    </>}

    {sections.map(([label, list]) => list.length > 0 && <div key={label} className={wb.section}>
      <h3>{label}<span>{list.length}</span></h3>
      <ul>{list.map(row)}</ul>
    </div>)}
    {!stats.doing.length && !stats.todo.length && !stats.done.length && <p className={wb.soft}>這個分類目前沒有任務。</p>}

    {canManage && cat && <div className={wb.drawerActions}>
      <button type="button" className={styles.btnPrimary} onClick={() => onNew(cat.id)}><Plus size={15} />新增待辦到這裡</button>
      <button type="button" className={styles.btnSecondary} onClick={async () => {
        if (window.confirm(`封存「${cat.name}」？已完成的任務會保留這個分類標籤。`) && await onSave(cat.id, { archived: true })) onClose()
      }}><Archive size={14} />封存分類</button>
    </div>}
  </aside>
}
