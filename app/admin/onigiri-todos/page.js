'use client'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Plus, CalendarDays, X, Play, Check } from 'lucide-react'
import { adminFetch, useAdmin } from '../AdminWorkspace'
import styles from '../admin.module.css'
import page from '../todos/todos.module.css'
import Avatar, { colorMap } from '../todos/Avatar'
import Timeline from '../todos/Timeline'
import Topics from '../todos/Topics'
import Whiteboard from '../todos/Whiteboard'
import { FOCUS, byUrgency, isOverdue, linkedTodo, matchesFocus, matchesWho, openCounts, taipeiToday } from '../todos/filters.mjs'

// 飯糰待辦: the 飯糰 app team's own board, apart from Dogtor's to-dos. Same look as
// /admin/todos (whiteboard, board, timeline), without Dogtor's AI, Notion, commits or points.
const API = '/api/admin/onigiri-todos'
const COLUMNS = [['todo', '待辦'], ['doing', '進行中'], ['done', '完成']]
const STATUS = { todo: '待辦', doing: '進行中', done: '完成', cancelled: '取消' }
const PRIORITY = { high: '高', normal: '中', low: '低' }
const FIELD = { title: '標題', description: '說明', status: '狀態', priority: '優先', assignee_user_id: '負責人', due_date: '期限', start_date: '開始日', area_id: '分類' }
const VIEWS = [['whiteboard', '白板'], ['board', '看板'], ['timeline', '時間軸']]
// 「未設期限」 on Dogtor's board explains its automatic 7-day due date, which this board does not have.
const FOCUS_HINT = {
  week: '從開始日到期限有碰到本週的待辦、已逾期的、進行中的高優先，以及本週完成的事項。',
  overdue: '已經過了期限、還沒完成的待辦。',
  high: '優先度設為「高」、還沒完成的待辦。',
  nodue: '還沒設期限的待辦。',
}
const EMPTY = { title: '', description: '', status: 'todo', priority: 'normal', assignee: '', due_date: '', start_date: '', area_id: '' }
const isOpen = t => t.status === 'todo' || t.status === 'doing'

async function api(url, options) {
  const response = await adminFetch(url, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.success === false) throw new Error(data.message || '操作失敗，請稍後再試')
  return data
}
const send = (url, method, body) => api(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
const toEditing = t => ({ ...t, assignee: t.assignee ? String(t.assignee.id) : '', due_date: t.due_date || '', start_date: t.start_date || '', area_id: t.area_id || '' })
const assigneeName = a => a ? a.name : '未指派'

export default function OnigiriTodosWithParams() {
  return <Suspense fallback={null}><OnigiriTodos /></Suspense>
}

function OnigiriTodos() {
  const { user } = useAdmin()
  const params = useSearchParams()
  const [todos, setTodos] = useState([])
  const [people, setPeople] = useState([])
  const [who, setWho] = useState(() => params.get('who') || 'all')
  const [focus, setFocus] = useState(() => params.get('focus') || 'all')
  const [view, setView] = useState(() => VIEWS.find(([key]) => key === params.get('view'))?.[0] || 'whiteboard')
  const [areas, setAreas] = useState([])
  const [showCancelled, setShowCancelled] = useState(false)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [dragId, setDragId] = useState(null)
  const [dropOn, setDropOn] = useState(null)

  const load = useCallback(async () => {
    try { setTodos((await api(API)).data) } catch (e) { setMessage(e.message) }
  }, [])
  useEffect(() => { load(); const timer = setInterval(load, 15000); return () => clearInterval(timer) }, [load])
  useEffect(() => { api(`${API}/assignees`).then(d => setPeople(d.data.people)).catch(() => {}) }, [])
  useEffect(() => { api(`${API}/areas`).then(d => setAreas(d.data)).catch(e => setMessage(e.message)) }, [])
  useEffect(() => {
    const url = new URL(window.location.href)
    for (const [key, value] of [['who', who], ['focus', focus], ['view', view]]) {
      if (value === 'all' || value === 'whiteboard') url.searchParams.delete(key)
      else url.searchParams.set(key, value)
    }
    window.history.replaceState(window.history.state, '', url)
  }, [who, focus, view])
  // A link from the bell or a push (?todo=<id>) opens that to-do once.
  const openedLink = useRef(null)
  useEffect(() => {
    const step = linkedTodo(params.get('todo'), openedLink.current, todos)
    openedLink.current = step.handled
    if (!step.open) return
    setEditing(toEditing(step.open))
    const url = new URL(window.location.href)
    url.searchParams.delete('todo')
    window.history.replaceState(window.history.state, '', url)
  }, [params, todos])

  async function patchTodo(todo, fields) {
    setTodos(list => list.map(t => t.id === todo.id ? { ...t, ...fields } : t))
    try { await send(`${API}/${todo.id}`, 'PATCH', fields) } catch (e) { setMessage(e.message) }
    await load()
  }
  const move = (todo, status) => patchTodo(todo, { status })
  const dragged = dragId != null && todos.find(t => t.id === dragId)
  function drop(status) {
    setDropOn(null); setDragId(null)
    if (dragged && dragged.status !== status) move(dragged, status)
  }

  const colors = colorMap(people)
  const today = taipeiToday()
  const counts = openCounts(todos)
  const visible = todos.filter(t => matchesWho(t, who, user.id) && (showCancelled || t.status !== 'cancelled') && matchesFocus(t, focus, today))
  const open = visible.filter(isOpen)
  const overdueCount = open.filter(t => isOverdue(t, today)).length
  const count = key => counts[key] ? `（${counts[key]}）` : ''
  const doneOrder = (a, b) => (b.completed_at || b.updated_at || '').localeCompare(a.completed_at || a.updated_at || '')

  return <>
    <div className={`${styles.langTabs} ${page.viewToggle}`} aria-label="待辦檢視">{VIEWS.map(([value, label]) =>
      <button key={value} className={`${styles.langTab} ${view === value ? styles.langTabActive : ''}`} onClick={() => setView(value)} aria-pressed={view === value}>{label}</button>)}</div>
    <div className={page.toolbar}>
      <label className={page.whoPick}><span>負責人</span>
        <select className={styles.input} value={who} onChange={e => setWho(e.target.value)}>
          <option value="all">所有人</option>
          <option value="me">我{count(`user:${user.id}`)}</option>
          <optgroup label="飯糰成員">{people.map(p => <option key={p.id} value={`user:${p.id}`}>{p.display_name}{count(`user:${p.id}`)}</option>)}</optgroup>
          <option value="none">未指派{count('none')}</option>
        </select>
      </label>
      <div className={page.avatarRow} aria-label="依負責人篩選">
        {people.filter(p => counts[`user:${p.id}`]).map(p => {
          const key = p.id === user.id ? 'me' : `user:${p.id}`
          const active = who === key || who === `user:${p.id}`
          return <button key={p.id} className={`${page.avatarPick} ${active ? page.avatarPickActive : ''}`} aria-pressed={active}
            aria-label={`${p.display_name}，${counts[`user:${p.id}`]} 件未完成`} title={`${p.display_name}：${counts[`user:${p.id}`]} 件未完成`} onClick={() => setWho(active ? 'all' : key)}>
            <Avatar assignee={{ type: 'user', id: p.id, name: p.display_name }} colors={colors} size={30} title="" />
            <span className={page.avatarCount}>{counts[`user:${p.id}`]}</span>
          </button>
        })}
      </div>
      <div className={styles.langTabs}>{FOCUS.map(([value, label]) => <button key={value} title={FOCUS_HINT[value] || ''} className={`${styles.langTab} ${focus === value ? styles.langTabActive : ''}`} onClick={() => setFocus(value)}>{label}</button>)}</div>
      <span className={page.summary}>{open.length} 件未完成{overdueCount > 0 && <> · <span className={page.overdue}>{overdueCount} 件逾期</span></>}</span>
      <label className={page.check}><input type="checkbox" checked={showCancelled} onChange={e => setShowCancelled(e.target.checked)} />顯示已取消</label>
      <button className={styles.btnPrimary} onClick={() => setEditing({ ...EMPTY })}><Plus size={16} />新增待辦</button>
    </div>
    {(FOCUS_HINT[focus] || view !== 'timeline') && <p className={page.focusHint}>
      {FOCUS_HINT[focus]}{view === 'board' && <span className={page.dragTip}>可以把卡片拖到其他欄改狀態。</span>}
      {view === 'whiteboard' && <span className={page.dragTip}>便利貼是這週要做的任務（開始到期限碰到本週，或已逾期；進行中的是實色）：拖到其他分類就改分類，拖到下方的狀態列就改狀態；按分類可以看全部任務、改名或新增待辦。</span>}
    </p>}
    {message && <p className={styles.inlineMessage} role="status">{message}<button className={page.dismiss} onClick={() => setMessage('')} aria-label="關閉"><X size={14} /></button></p>}
    {view === 'whiteboard' ? <Whiteboard todos={visible} areas={areas} setAreas={setAreas} colors={colors} canManage today={today} api={api} send={send} me={user}
      base={API} ai={false} onOpen={t => setEditing(toEditing(t))} onNew={areaId => setEditing({ ...EMPTY, area_id: areaId })}
      onSchedule={topic => setEditing({ ...EMPTY, title: topic.title.slice(0, 200), description: topic.body })} onPatchTodo={patchTodo} onMessage={setMessage} />
      : view === 'timeline' ? <Timeline todos={visible} today={today} name={t => assigneeName(t.assignee)} onOpen={t => setEditing(toEditing(t))}
      onShowNoDue={() => { setFocus('nodue'); setView('board') }} /> : <div className={page.board}>
      {COLUMNS.map(([status, label]) => {
        const items = visible.filter(t => t.status === status || (status === 'done' && t.status === 'cancelled'))
          .sort(status === 'done' ? doneOrder : byUrgency(today))
        const filtered = who !== 'all' || focus !== 'all'
        const canDrop = dragged && dragged.status !== status
        return <section key={status} className={`${page.column} ${canDrop && dropOn === status ? page.dropTarget : ''}`}
          onDragOver={e => { if (canDrop) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDropOn(status) } }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDropOn(null) }}
          onDrop={e => { e.preventDefault(); drop(status) }}>
          <header><span>{label}</span><span className={styles.countBadge}>{items.length}</span></header>
          {!items.length && <p className={page.empty}>{filtered ? (status === 'done' ? '—' : '這個篩選下沒有事項。') : status === 'todo' ? '還沒有待辦，按「新增待辦」開始吧。' : '—'}</p>}
          {items.map(t => {
            const overdue = isOverdue(t, today)
            const draggable = t.status !== 'cancelled'
            return <article key={t.id} className={`${page.card} ${t.status === 'cancelled' ? page.cancelled : ''} ${dragId === t.id ? page.dragging : ''}`} onClick={() => setEditing(toEditing(t))}
              draggable={draggable} onDragStart={draggable ? e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(t.id)); setDragId(t.id) } : undefined}
              onDragEnd={() => { setDragId(null); setDropOn(null) }}>
              <div className={page.cardTop}><span className={page.id}>#{t.id}</span>{t.priority !== 'normal' && <span className={`${page.priority} ${page[t.priority]}`}>{PRIORITY[t.priority]}</span>}{t.status === 'cancelled' && <span className={page.priority}>已取消</span>}</div>
              <h3>{t.title}</h3>
              <div className={page.meta}>
                <span className={page.who}><Avatar assignee={t.assignee} colors={colors} size={26} />{assigneeName(t.assignee)}</span>
                {t.due_date && <span className={overdue ? page.overdue : ''}><CalendarDays size={12} />{t.due_date.slice(5).replace('-', '/')}</span>}
              </div>
              {isOpen(t) && <div className={page.quick} onClick={e => e.stopPropagation()}>
                {t.status === 'todo' && <button onClick={() => move(t, 'doing')}><Play size={11} />開始</button>}
                <button onClick={() => move(t, 'done')}><Check size={12} />完成</button>
              </div>}
            </article>
          })}
        </section>
      })}
    </div>}
    {view !== 'whiteboard' && <Topics api={api} send={send} me={user} canManage={user.role === 'super_admin'} colors={colors} base={API} onMessage={setMessage}
      onSchedule={topic => setEditing({ ...EMPTY, title: topic.title.slice(0, 200), description: topic.body })} />}
    {editing && <TodoDialog todo={editing} setTodo={setEditing} people={people} areas={areas}
      onSaved={async text => { setEditing(null); setMessage(text); await load() }} />}
  </>
}

function TodoDialog({ todo, setTodo, people, areas, onSaved }) {
  const [events, setEvents] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => { if (todo.id) api(`${API}/${todo.id}/events`).then(d => setEvents(d.data)).catch(() => {}) }, [todo.id])
  const names = Object.fromEntries(people.map(p => [p.id, p.display_name]))
  function show(key, value) {
    if (value === null || value === '' || value === undefined) return '（空）'
    if (key === 'area_id') return areas.find(a => a.id === value)?.name || `#${value}`
    return key === 'status' ? STATUS[value] : key === 'priority' ? PRIORITY[value] : key === 'assignee_user_id' ? names[value] || `#${value}` : String(value).slice(0, 40)
  }
  async function submit(e) {
    e.preventDefault()
    if (todo.start_date && todo.due_date && todo.start_date > todo.due_date) { setError('開始日不能晚於期限'); return }
    setBusy(true); setError('')
    const body = { title: todo.title, description: todo.description || null, status: todo.status, priority: todo.priority,
      assignee_user_id: todo.assignee ? Number(todo.assignee) : null, due_date: todo.due_date || null, start_date: todo.start_date || null,
      area_id: todo.area_id ? Number(todo.area_id) : null }
    try {
      if (todo.id) await send(`${API}/${todo.id}`, 'PATCH', body)
      else await send(API, 'POST', body)
      onSaved(todo.id ? '待辦已更新' : '待辦已新增')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="onigiri-todo-title"><form className={`${styles.modal} ${styles.employeeModal}`} onSubmit={submit}>
    <button type="button" className={styles.modalClose} onClick={() => setTodo(null)} aria-label="關閉"><X size={18} /></button>
    <h2 id="onigiri-todo-title">{todo.id ? `飯糰待辦 #${todo.id}` : '新增飯糰待辦'}</h2>
    {todo.id && <p className={styles.hint}>由 {todo.created_by || '—'} 建立</p>}
    <div className={styles.form}>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-name">標題</label><input id="ot-name" className={styles.input} required maxLength={200} autoFocus={!todo.id} value={todo.title} onChange={e => setTodo({ ...todo, title: e.target.value })} /></div>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-desc">說明</label><textarea id="ot-desc" className={styles.textarea} rows={3} maxLength={4000} value={todo.description || ''} onChange={e => setTodo({ ...todo, description: e.target.value })} /></div>
      <div className={styles.formColumns}>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-who">負責人</label><select id="ot-who" className={styles.input} value={todo.assignee || ''} onChange={e => setTodo({ ...todo, assignee: e.target.value })}>
          <option value="">未指派</option>
          {people.map(p => <option key={p.id} value={p.id}>{p.display_name}{p.job_title ? `（${p.job_title}）` : ''}</option>)}
        </select></div>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-priority">優先順序</label><select id="ot-priority" className={styles.input} value={todo.priority} onChange={e => setTodo({ ...todo, priority: e.target.value })}>{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      </div>
      <div className={styles.formColumns}>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-start">開始日</label><input id="ot-start" type="date" className={styles.input} value={todo.start_date || ''} max={todo.due_date || undefined} onChange={e => setTodo({ ...todo, start_date: e.target.value })} /></div>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-due">期限</label><input id="ot-due" type="date" className={styles.input} value={todo.due_date || ''} min={todo.start_date || undefined} onChange={e => setTodo({ ...todo, due_date: e.target.value })} /></div>
      </div>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-area">分類</label><select id="ot-area" className={styles.input} value={todo.area_id || ''} onChange={e => setTodo({ ...todo, area_id: e.target.value })}>
        <option value="">未分類</option>
        {areas.filter(a => !a.parent_id).map(top => <optgroup key={top.id} label={top.name}>
          {areas.filter(a => a.parent_id === top.id).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </optgroup>)}
      </select></div>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="ot-status">狀態</label><select id="ot-status" className={styles.input} value={todo.status} onChange={e => setTodo({ ...todo, status: e.target.value })}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
    </div>
    {events.length > 0 && <div className={page.history}><h3>變更紀錄</h3><ul>{events.map(ev => <li key={ev.id}>
      <span className={page.human}>{ev.actor || '系統'}</span>
      <span>{ev.action === 'created' ? '建立' : Object.entries(ev.changes).map(([k, [a, b]]) => `${FIELD[k] || k}：${show(k, a)} → ${show(k, b)}`).join('；')}</span>
    </li>)}</ul></div>}
    {error && <p role="alert" className={styles.loginError}>{error}</p>}
    <div className={styles.modalActions}><button type="button" className={styles.btnSecondary} onClick={() => setTodo(null)}>關閉</button><button className={styles.btnPrimary} disabled={busy}>{busy ? '儲存中…' : '儲存'}</button></div>
  </form></div>
}
