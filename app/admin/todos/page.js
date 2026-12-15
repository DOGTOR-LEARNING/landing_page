'use client'
import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Plus, Bot, CalendarDays, Hash, X, RotateCcw, Play, Check, RefreshCw, ExternalLink, CloudOff, GitCommitHorizontal, BellRing } from 'lucide-react'
import { adminFetch, useAdmin } from '../AdminWorkspace'
import styles from '../admin.module.css'
import page from './todos.module.css'
import NotionDialog, { ago } from './NotionDialog'
import CommitDialog from './CommitDialog'
import ReminderDialog from './ReminderDialog'
import ContributionReview from './ContributionReview'
import Timeline from './Timeline'
import Avatar, { colorMap } from './Avatar'
import Whiteboard from './Whiteboard'
import { Owners, StepsPanel } from './Steps'
import { partsPoints } from './steps.mjs'
import { AREA_STYLE } from './whiteboard.mjs'
import { FOCUS, FOCUS_HINT, byUrgency, isOverdue, linkedTodo, matchesFocus, matchesWho, openCounts, sumPoints, taipeiDate, taipeiToday } from './filters.mjs'

const COLUMNS = [['todo', '待辦'], ['doing', '進行中'], ['done', '完成']]
const STATUS = { todo: '待辦', doing: '進行中', done: '完成', cancelled: '取消' }
const PRIORITY = { high: '高', normal: '中', low: '低' }
const FIELD = { title: '標題', description: '說明', status: '狀態', priority: '優先', assignee_user_id: '負責員工', assignee_agent_id: '負責 AI', due_date: '期限', start_date: '開始日', external_assignee: '負責人（Notion）', estimate_points: '預估工時', contribution: '貢獻點數', completed_on: '完成日', area_id: '分類', step: '分工', step_status: '那格的狀態', steps_mode: '分工方式', merged: '併入的待辦', merged_into: '併入到', reason: 'AI 整合理由' }
const VIEWS = [['whiteboard', '白板'], ['board', '看板'], ['timeline', '時間軸'], ['contributions', '點數表']]
const HIDDEN_CHANGES = new Set(['estimate_source', 'estimate_reason'])
// Step and merge changes are taken back in the steps themselves (or with 拆回來).
const NOT_UNDOABLE = new Set(['contribution', 'step_added', 'step_updated', 'step_removed', 'merged', 'merged_away', 'unmerged', 'merge_reason'])
const MERGE_CHECK_EVERY = 60000 // the AI looks at new to-dos for the same piece of work
const MERGE_CHECK_BACKLOG_EVERY = 8000
const POINTS = Array.from({ length: 10 }, (_, i) => i + 1)
const EMPTY = { title: '', description: '', status: 'todo', priority: 'normal', assignee: '', due_date: '', start_date: '', estimate_points: '', area_id: '' }
const ESTIMATE_EVERY = 60000
const ESTIMATE_ON_SCREEN_EVERY = 20000 // sooner while to-dos on screen still have no points
const CLASSIFY_EVERY = 20000
const CLASSIFY_BACKLOG_EVERY = 6000 // while the AI is still working through a backlog
const isOpen = t => t.status === 'todo' || t.status === 'doing'

async function api(url, options) {
  const response = await adminFetch(url, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.success === false) throw new Error(data.message || (typeof data.detail === 'string' && data.detail) || '操作失敗，請稍後再試')
  return data
}
const send = (url, method, body) => api(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

function assigneeValue(todo) {
  return todo.assignee ? `${todo.assignee.type}:${todo.assignee.id ?? ''}` : ''
}
const toEditing = t => ({ ...t, assignee: assigneeValue(t), due_date: t.due_date || '', start_date: t.start_date || '', external_name: t.assignee?.type === 'external' ? t.assignee.name : null,
  estimate_points: t.estimate_points || '', original_points: t.estimate_points || '', area_id: t.area_id || '', original_area: t.area_id || '',
  completed_on: t.status === 'done' ? taipeiDate(t.completed_at) || '' : '', original_completed: t.status === 'done' ? taipeiDate(t.completed_at) || '' : '' })
function assigneeName(assignee) {
  if (!assignee) return '未指派'
  return assignee.type === 'agent' ? `AI ${assignee.name}` : assignee.type === 'external' ? `${assignee.name}（Notion）` : assignee.name
}
function assigneeFields(value) {
  const [type, id] = value.split(':')
  return { assignee_user_id: type === 'user' ? Number(id) : null, assignee_agent_id: type === 'agent' ? Number(id) : null }
}

export default function TodosPageWithParams() {
  return <Suspense fallback={null}><TodosPage /></Suspense>
}

function TodosPage() {
  const { user } = useAdmin()
  const params = useSearchParams()
  const [todos, setTodos] = useState([])
  const [people, setPeople] = useState({ people: [], agents: [] })
  const [who, setWho] = useState(() => params.get('who') || 'all')
  const [focus, setFocus] = useState(() => params.get('focus') || 'all')
  const [view, setView] = useState(() => VIEWS.find(([key]) => key === params.get('view'))?.[0] || 'whiteboard')
  const [areas, setAreas] = useState([])
  const [showCancelled, setShowCancelled] = useState(false)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [notion, setNotion] = useState(null)
  const [notionOpen, setNotionOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [commitsOpen, setCommitsOpen] = useState(false)
  const [remindersOpen, setRemindersOpen] = useState(false)
  const [dragId, setDragId] = useState(null)
  const [dropOn, setDropOn] = useState(null)
  const canManage = user.permissions.includes('todos.manage')
  const lastEstimate = useRef(0)
  const lastMergeCheck = useRef(0)
  const mergeBacklog = useRef(true)
  const lastClassify = useRef(0)
  const classifyBacklog = useRef(false)

  const load = useCallback(async () => {
    try {
      const data = await api('/api/admin/todos')
      setTodos(data.data)
    } catch (e) { setMessage(e.message) }
  }, [])
  // Open to-dos without points get an AI estimate, the ones on screen first.
  const unestimatedOnScreen = todos.filter(t => isOpen(t) && !t.estimate_points && matchesWho(t, who, user.id) && matchesFocus(t, focus, taipeiToday()))
    .map(t => t.id).slice(0, 100)
  const screenKey = unestimatedOnScreen.join(',')
  useEffect(() => {
    const missing = todos.some(t => isOpen(t) && !t.estimate_points)
    const wait = screenKey ? ESTIMATE_ON_SCREEN_EVERY : ESTIMATE_EVERY
    if (view === 'contributions' || !missing || Date.now() - lastEstimate.current < wait) return
    lastEstimate.current = Date.now()
    send('/api/admin/todos/estimate', 'POST', { ids: screenKey ? screenKey.split(',').map(Number) : [] })
      .then(d => { if (d.data.estimated) load() }).catch(() => {})
  }, [todos, screenKey, load, view])
  // To-dos with no category get filed by the AI, the ones on screen first. Right after
  // categories go live there is a backlog, so it keeps going every few seconds until done.
  const unclassifiedOnScreen = todos.filter(t => t.status !== 'cancelled' && !t.area_id && matchesWho(t, who, user.id))
    .map(t => t.id).slice(0, 100)
  const unclassifiedKey = unclassifiedOnScreen.join(',')
  useEffect(() => {
    const wait = classifyBacklog.current ? CLASSIFY_BACKLOG_EVERY : CLASSIFY_EVERY
    if (!areas.length || view === 'contributions' || !unclassifiedKey || Date.now() - lastClassify.current < wait) return
    lastClassify.current = Date.now()
    send('/api/admin/todos/classify', 'POST', { ids: unclassifiedKey.split(',').map(Number) })
      .then(d => {
        classifyBacklog.current = d.data.classified > 0 && d.data.remaining > 0
        if (d.data.classified) { load(); api('/api/admin/todos/areas').then(a => setAreas(a.data)).catch(() => {}) }
      }).catch(() => {})
  }, [todos, unclassifiedKey, load, view, areas.length])
  // Keep the chosen view in the URL so it survives a reload and can be shared.
  useEffect(() => {
    const url = new URL(window.location.href)
    for (const [key, value] of [['who', who], ['focus', focus], ['view', view]]) {
      if (value === 'all' || value === 'whiteboard') url.searchParams.delete(key)
      else url.searchParams.set(key, value)
    }
    window.history.replaceState(window.history.state, '', url)
  }, [who, focus, view])
  useEffect(() => { load(); const timer = setInterval(load, 15000); return () => clearInterval(timer) }, [load])
  useEffect(() => { api('/api/admin/todos/assignees').then(d => setPeople(d.data)).catch(() => {}) }, [])
  useEffect(() => { api('/api/admin/todos/areas').then(d => setAreas(d.data)).catch(e => setMessage(e.message)) }, [])
  // New to-dos are compared with the board around them: similar ones from the same time are
  // the same piece of work, and the AI puts them into one to-do, each as a part.
  useEffect(() => {
    const wait = mergeBacklog.current ? MERGE_CHECK_BACKLOG_EVERY : MERGE_CHECK_EVERY
    if (!todos.length || view === 'contributions' || Date.now() - lastMergeCheck.current < wait) return
    lastMergeCheck.current = Date.now()
    send('/api/admin/todos/merge-check', 'POST', {}).then(d => {
      mergeBacklog.current = (d.data.remaining || 0) > 0
      if (d.data.merged) {
        load()
        setMessage('AI 把同一時期類似的待辦整理成一個：' + (d.data.groups || []).map(g => `#${g.keep}（${g.reason}）`).join('；') + '。打開待辦可以把不對的那格拆出來。')
      }
    }).catch(() => {})
  }, [todos, view, load])
  // With Notion connected, pull its edits when the board opens and every minute while it stays open.
  const syncNotion = useCallback(async (quiet = true) => {
    setSyncing(true)
    try {
      const data = (await api('/api/admin/todos/notion/sync', { method: 'POST' })).data
      setNotion(data.status)
      if (data.pulled.imported || data.pulled.updated || data.pulled.removed || data.pushed.created) await load()
    } catch (e) { if (!quiet) setMessage(e.message) } finally { setSyncing(false) }
  }, [load])
  useEffect(() => {
    let timer
    api('/api/admin/todos/notion').then(d => {
      setNotion(d.data)
      if (d.data.connected) { syncNotion(); timer = setInterval(syncNotion, 60000) }
    }).catch(() => {})
    return () => clearInterval(timer)
  }, [syncNotion])
  // A link to /admin/todos?todo=<id> (bell, push, another page) opens that to-do once, then drops
  // the parameter: left in the URL, every 15-second reload reopened the dialog after it was closed.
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
    // Show the change right away; the reload settles the details.
    setTodos(list => list.map(t => t.id === todo.id ? { ...t, ...fields } : t))
    try { await send(`/api/admin/todos/${todo.id}`, 'PATCH', fields) } catch (e) { setMessage(e.message) }
    await load()
  }
  const move = (todo, status) => patchTodo(todo, { status })
  const dragged = dragId != null && todos.find(t => t.id === dragId)
  function drop(status) {
    setDropOn(null); setDragId(null)
    if (dragged && dragged.status !== status) move(dragged, status)
  }

  const colors = colorMap(people.people)
  const areaById = new Map(areas.map(a => [a.id, a]))
  const areaChip = id => {
    const area = areaById.get(id), top = area && areaById.get(area.parent_id)
    if (!area) return null
    return <span className={page.areaChip} style={{ background: (AREA_STYLE[top?.key] || AREA_STYLE.dogtor).tint, color: (AREA_STYLE[top?.key] || AREA_STYLE.dogtor).ink }} title={`${top?.name}／${area.name}`}>{area.name}</span>
  }
  const today = taipeiToday()
  const counts = openCounts(todos)
  const forWho = todos.filter(t => matchesWho(t, who, user.id))
  const visible = forWho.filter(t => (showCancelled || t.status !== 'cancelled') && matchesFocus(t, focus, today))
  // The summary counts what the board shows: this person, this focus.
  const open = visible.filter(isOpen)
  const overdueCount = open.filter(t => isOverdue(t, today)).length
  const openPoints = sumPoints(open)
  const count = key => counts[key] ? `（${counts[key]}）` : ''
  const doneOrder = (a, b) => (b.completed_at || b.updated_at || '').localeCompare(a.completed_at || a.updated_at || '')
  const viewTabs = <div className={`${styles.langTabs} ${page.viewToggle}`} aria-label="待辦檢視">{VIEWS.map(([value, label]) =>
    <button key={value} className={`${styles.langTab} ${view === value ? styles.langTabActive : ''}`} onClick={() => setView(value)} aria-pressed={view === value}>{label}</button>)}</div>
  const todoDialog = editing && <TodoDialog todo={editing} setTodo={setEditing} people={people} areas={areas} canManage={canManage}
    todos={todos} colors={colors} onRefresh={load}
    onSaved={async text => { setEditing(null); setMessage(text); await load() }} />

  if (view === 'contributions') return <>
    {viewTabs}
    <ContributionReview api={api} send={send} canManage={canManage} colors={colors} areas={areas} who={who} setWho={setWho} myId={user.id} onOpenTodo={todo => setEditing(toEditing(todo))} />
    {todoDialog}
  </>

  return <>
    {viewTabs}
    <div className={page.toolbar}>
      <label className={page.whoPick}><span>負責人</span>
        <select className={styles.input} value={who} onChange={e => setWho(e.target.value)}>
          <option value="all">所有人</option>
          <option value="me">我{count(`user:${user.id}`)}</option>
          <optgroup label="同事">{people.people.map(p => <option key={p.id} value={`user:${p.id}`}>{p.display_name}{count(`user:${p.id}`)}</option>)}</optgroup>
          {people.agents.length > 0 && <optgroup label="AI 角色">{people.agents.map(a => <option key={a.id} value={`agent:${a.id}`}>AI {a.display_name}{count(`agent:${a.id}`)}</option>)}</optgroup>}
          <optgroup label="其他"><option value="none">未指派{count('none')}</option><option value="external">Notion 上的非後台成員{count('external')}</option></optgroup>
        </select>
      </label>
      <div className={page.avatarRow} aria-label="依負責人篩選">
        {people.people.filter(p => counts[`user:${p.id}`]).map(p => {
          const key = p.id === user.id ? 'me' : `user:${p.id}`
          const active = who === key || who === `user:${p.id}`
          return <button key={p.id} className={`${page.avatarPick} ${active ? page.avatarPickActive : ''}`} aria-pressed={active} aria-label={`${p.display_name}，${counts[`user:${p.id}`]} 件未完成`}
            title={`${p.display_name}：${counts[`user:${p.id}`]} 件未完成`} onClick={() => setWho(active ? 'all' : key)}>
            <Avatar assignee={{ type: 'user', id: p.id, name: p.display_name }} colors={colors} size={30} title="" />
            <span className={page.avatarCount}>{counts[`user:${p.id}`]}</span>
          </button>
        })}
      </div>
      <div className={styles.langTabs}>{FOCUS.map(([value, label]) => <button key={value} title={FOCUS_HINT[value] || ''} className={`${styles.langTab} ${focus === value ? styles.langTabActive : ''}`} onClick={() => setFocus(value)}>{label}</button>)}</div>
      <span className={page.summary}>{open.length} 件未完成{openPoints > 0 && ` · 預估 ${openPoints} 小時`}{overdueCount > 0 && <> · <span className={page.overdue}>{overdueCount} 件逾期</span></>}</span>
      <label className={page.check}><input type="checkbox" checked={showCancelled} onChange={e => setShowCancelled(e.target.checked)} />顯示已取消</label>
      {notion && (notion.connected
        ? <button className={page.notionChip} onClick={() => setNotionOpen(true)} title={notion.last_error || ''}>
          <span className={notion.last_error ? page.dotError : page.dotOk} />Notion · {syncing ? '同步中…' : ago(notion.last_pull_at)}
          <RefreshCw size={13} className={syncing ? page.spin : ''} onClick={e => { e.stopPropagation(); syncNotion(false) }} aria-label="立即同步" />
        </button>
        : canManage && <button className={page.notionChip} onClick={() => setNotionOpen(true)}><CloudOff size={13} />連接 Notion</button>)}
      <button className={page.notionChip} onClick={() => setRemindersOpen(true)} title="每天提醒你和團隊還沒完成的待辦"><BellRing size={14} />提醒設定</button>
      {canManage && <button className={page.notionChip} onClick={() => setCommitsOpen(true)} title="Team Lead 讀最近的 commit，關閉已經做完的待辦"><GitCommitHorizontal size={14} />從 commit 檢查</button>}
      {canManage && <button className={styles.btnPrimary} onClick={() => setEditing({ ...EMPTY })}><Plus size={16} />新增待辦</button>}
    </div>
    {(FOCUS_HINT[focus] || (canManage && (view === 'board' || view === 'whiteboard'))) && <p className={page.focusHint}>
      {FOCUS_HINT[focus]}
      {canManage && view === 'board' && <span className={page.dragTip}>可以把卡片拖到其他欄改狀態。</span>}
      {canManage && view === 'whiteboard' && <span className={page.dragTip}>便利貼是這週要做的任務（開始到結束碰到本週，或已逾期；進行中的是實色）：拖到其他分類就改分類，拖到下方的狀態列就改狀態；分類依重要度與熱度自動排，越重要越上面；拖分類把手可以把整組移到其他大區塊。</span>}
    </p>}
    {message && <p className={styles.inlineMessage} role="status">{message}<button className={page.dismiss} onClick={() => setMessage('')} aria-label="關閉"><X size={14} /></button></p>}
    {view === 'whiteboard' ? <Whiteboard todos={visible} areas={areas} setAreas={setAreas} colors={colors} canManage={canManage} today={today} api={api} send={send} me={user}
      onOpen={t => setEditing(toEditing(t))} onNew={areaId => setEditing({ ...EMPTY, area_id: areaId })}
      onSchedule={topic => setEditing({ ...EMPTY, title: topic.title.slice(0, 200), description: topic.body })} onPatchTodo={patchTodo} onMessage={setMessage} />
      : view === 'timeline' ? <Timeline todos={visible} areas={areas} today={today} name={t => assigneeName(t.assignee)} onOpen={t => setEditing(toEditing(t))}
      onShowNoDue={() => { setFocus('nodue'); setView('board') }} /> : <div className={page.board}>
      {COLUMNS.map(([status, label]) => {
        const items = visible.filter(t => t.status === status || (status === 'done' && t.status === 'cancelled'))
          .sort(status === 'done' ? doneOrder : byUrgency(today))
        const filtered = who !== 'all' || focus !== 'all'
        const canDrop = canManage && dragged && dragged.status !== status
        return <section key={status} className={`${page.column} ${canDrop && dropOn === status ? page.dropTarget : ''}`}
          onDragOver={e => { if (canDrop) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setDropOn(status) } }}
          onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDropOn(null) }}
          onDrop={e => { e.preventDefault(); drop(status) }}>
          <header><span>{label}</span><span>{status !== 'done' && sumPoints(items) > 0 && <span className={page.pointsTotal}>{sumPoints(items)} 小時</span>}<span className={styles.countBadge}>{items.length}</span></span></header>
          {!items.length && <p className={page.empty}>{filtered ? (status === 'done' ? '—' : '這個篩選下沒有事項。') : status === 'todo' ? '沒有待辦。討論後 Team Lead 也會幫忙建立。' : '—'}</p>}
          {items.map(t => {
            const overdue = isOverdue(t, today)
            const draggable = canManage && t.status !== 'cancelled'
            return <article key={t.id} className={`${page.card} ${t.status === 'cancelled' ? page.cancelled : ''} ${dragId === t.id ? page.dragging : ''}`} onClick={() => setEditing(toEditing(t))}
              draggable={draggable} onDragStart={draggable ? e => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(t.id)); setDragId(t.id) } : undefined}
              onDragEnd={() => { setDragId(null); setDropOn(null) }}>
              <div className={page.cardTop}><span className={page.id}>#{t.id}</span>{t.priority !== 'normal' && <span className={`${page.priority} ${page[t.priority]}`}>{PRIORITY[t.priority]}</span>}{t.estimate_points ? <span className={page.points} title={t.estimate_source === 'ai' ? `AI 預估：${t.estimate_reason || ''}` : '手動設定預估工時'}>{t.estimate_source === 'ai' && <Bot size={11} />}{t.estimate_points} 小時</span>
                : isOpen(t) && <span className={page.pointsPending} title="AI 稍後會預估工時，也可以手動設定">估工時中</span>}{t.created_by_ai && <span className={page.ai}><Bot size={11} />AI 建立</span>}{t.status === 'cancelled' && <span className={page.priority}>已取消</span>}{t.notion_url && <a className={page.notion} href={t.notion_url} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} title={t.notion_pending ? '還沒寫入 Notion，稍後會自動同步' : '在 Notion 打開'}>N{t.notion_pending ? '…' : ''}</a>}</div>
              <h3>{t.title}</h3>
              <div className={page.meta}>
                {t.steps?.length ? <Owners todo={t} colors={colors} />
                  : <span className={page.who}><Avatar assignee={t.assignee} colors={colors} size={26} />{assigneeName(t.assignee)}</span>}
                {t.due_date && <span className={overdue ? page.overdue : ''}><CalendarDays size={12} />{t.due_date.slice(5).replace('-', '/')}</span>}
                {t.room_name && <span><Hash size={12} />{t.room_name}</span>}
                {areaChip(t.area_id)}
              </div>
              {canManage && (t.status === 'todo' || t.status === 'doing') && <div className={page.quick} onClick={e => e.stopPropagation()}>
                {t.status === 'todo' && <button onClick={() => move(t, 'doing')}><Play size={11} />開始</button>}
                <button onClick={() => move(t, 'done')}><Check size={12} />完成</button>
              </div>}
            </article>
          })}
        </section>
      })}
    </div>}
    {todoDialog}
    {remindersOpen && <ReminderDialog canManage={canManage} onClose={() => setRemindersOpen(false)} />}
    {commitsOpen && <CommitDialog canManage={canManage} onClose={() => setCommitsOpen(false)} onChanged={load} />}
    {notionOpen && <NotionDialog people={people} canManage={canManage} onClose={() => setNotionOpen(false)}
      onSynced={async () => { setNotion((await api('/api/admin/todos/notion')).data); await load() }} />}
  </>
}

function TodoDialog({ todo, setTodo, people, areas, canManage, onSaved, todos, colors, onRefresh }) {
  const [events, setEvents] = useState([])
  const [estimating, setEstimating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [stepMessage, setStepMessage] = useState('')
  const loadEvents = useCallback(() => {
    if (todo.id) api(`/api/admin/todos/${todo.id}/events`).then(d => setEvents(d.data)).catch(() => {})
  }, [todo.id])
  useEffect(() => { loadEvents() }, [loadEvents])
  const names = { user: Object.fromEntries(people.people.map(p => [p.id, p.display_name])), agent: Object.fromEntries(people.agents.map(a => [a.id, a.display_name])) }
  function show(key, value) {
    if (value === null || value === '' || value === undefined) return '（空）'
    if (key === 'area_id') { const a = areas.find(x => x.id === value); return a ? a.name : `#${value}` }
    if (key === 'contribution') return `${value.allocations.map(item => `${names.user[item.user_id] || `#${item.user_id}`} ${item.points} 點`).join('、')}（${value.reason}）`
    if (key === 'merged_into') return `#${value}`
    if (key === 'steps_mode') return value === 'relay' ? '接力' : '一起做'
    return key === 'status' || key === 'step_status' ? STATUS[value] : key === 'priority' ? PRIORITY[value] : key === 'assignee_user_id' ? names.user[value] || `#${value}`
      : key === 'assignee_agent_id' ? `AI ${names.agent[value] || value}` : key === 'estimate_points' ? `${value} 小時` : String(value).slice(0, 40)
  }
  async function submit(e) {
    e.preventDefault()
    if (todo.start_date && todo.due_date && todo.start_date > todo.due_date) { setError('開始日不能晚於期限'); return }
    setBusy(true); setError('')
    // A Notion-only assignee stays as it is unless someone else is picked.
    const keepExternal = (todo.assignee || '').startsWith('external:')
    const body = { title: todo.title, description: todo.description || null, status: todo.status, priority: todo.priority, due_date: todo.due_date || null, start_date: todo.start_date || null, ...(keepExternal ? {} : assigneeFields(todo.assignee || '')) }
    // Points are sent only when changed here: resending an AI estimate would turn it into a manual one.
    if (String(todo.estimate_points || '') !== String(todo.original_points || '')) body.estimate_points = todo.estimate_points ? Number(todo.estimate_points) : null
    // Same for the category: resending an empty one would undo the AI filing it while the dialog was open.
    if (String(todo.area_id || '') !== String(todo.original_area || '')) body.area_id = todo.area_id ? Number(todo.area_id) : null
    // A finished to-do logged late: the day it was really finished, so it counts in that week's points.
    if (todo.status === 'done' && todo.completed_on && todo.completed_on !== todo.original_completed) body.completed_on = todo.completed_on
    try {
      if (todo.id) await send(`/api/admin/todos/${todo.id}`, 'PATCH', body)
      else await send('/api/admin/todos', 'POST', body)
      onSaved(todo.id ? '待辦已更新' : '待辦已新增')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  async function reestimate() {
    setEstimating(true); setError('')
    try {
      const fresh = (await send(`/api/admin/todos/${todo.id}/reestimate`, 'POST', {})).data
      // Keep unsaved edits in the other fields.
      setTodo({ ...todo, estimate_points: fresh.estimate_points || '', original_points: fresh.estimate_points || '',
        estimate_source: fresh.estimate_source, estimate_reason: fresh.estimate_reason })
      loadEvents()
    } catch (err) { setError(err.message) } finally { setEstimating(false) }
  }
  async function undo(event) {
    try { await send(`/api/admin/todos/events/${event.id}/undo`, 'POST', {}); onSaved('已復原這次變更') } catch (err) { setError(err.message) }
  }
  const disabled = !canManage
  return <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="todo-title"><form className={`${styles.modal} ${styles.employeeModal}`} onSubmit={submit}>
    <button type="button" className={styles.modalClose} onClick={() => setTodo(null)} aria-label="關閉"><X size={18} /></button>
    <h2 id="todo-title">{todo.id ? `待辦 #${todo.id}` : '新增待辦'}</h2>
    {todo.id && <p className={styles.hint}>由 {todo.created_by || '—'} 建立{todo.room_id && <> · 來自 <Link href={`/admin/ai-team?room=${todo.room_id}&message=${todo.source_message_id || ''}`}>#{todo.room_name}</Link></>}{todo.notion_url && <> · <a href={todo.notion_url} target="_blank" rel="noreferrer">在 Notion 打開 <ExternalLink size={12} /></a></>}</p>}
    <fieldset className={styles.form} disabled={disabled} style={{ border: 0 }}>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-name">標題</label><input id="todo-name" className={styles.input} required maxLength={200} value={todo.title} onChange={e => setTodo({ ...todo, title: e.target.value })} /></div>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-desc">說明</label><textarea id="todo-desc" className={styles.textarea} rows={3} maxLength={4000} value={todo.description || ''} onChange={e => setTodo({ ...todo, description: e.target.value })} /></div>
      <div className={styles.formColumns}>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-area">分類</label><select id="todo-area" className={styles.input} value={todo.area_id || ''} onChange={e => setTodo({ ...todo, area_id: e.target.value })}>
          <option value="">{todo.original_area ? '未分類' : '交給 AI 分類'}</option>
          {areas.filter(a => !a.parent_id).map(top => <optgroup key={top.id} label={top.name}>{areas.filter(a => a.parent_id === top.id).map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</optgroup>)}
        </select></div>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-who">負責人</label><select id="todo-who" className={styles.input} value={todo.assignee || ''} onChange={e => setTodo({ ...todo, assignee: e.target.value })}>
          <option value="">未指派</option>
          {todo.assignee?.startsWith?.('external:') && <option value={todo.assignee}>{assigneeName({ type: 'external', name: todo.external_name })}</option>}
          <optgroup label="同事">{people.people.map(p => <option key={p.id} value={`user:${p.id}`}>{p.display_name}{p.job_title ? `（${p.job_title}）` : ''}</option>)}</optgroup>
          <optgroup label="AI 角色">{people.agents.map(a => <option key={a.id} value={`agent:${a.id}`}>AI {a.display_name}</option>)}</optgroup>
        </select></div>
      </div>
      <div className={styles.formColumns}>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-start">開始日</label><input id="todo-start" type="date" className={styles.input} value={todo.start_date || ''} max={todo.due_date || undefined} onChange={e => setTodo({ ...todo, start_date: e.target.value })} /></div>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-due">期限</label><input id="todo-due" type="date" className={styles.input} value={todo.due_date || ''} min={todo.start_date || undefined} onChange={e => setTodo({ ...todo, due_date: e.target.value })} />{!todo.due_date && ['todo', 'doing'].includes(todo.status) && <span className={styles.hint}>不填就自動設成開始日（沒填就是今天）起 7 天，照樣會算逾期</span>}</div>
      </div>
      <div className={styles.formColumns}>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-status">狀態</label><select id="todo-status" className={styles.input} value={todo.status} onChange={e => setTodo({ ...todo, status: e.target.value })}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-priority">優先順序</label><select id="todo-priority" className={styles.input} value={todo.priority} onChange={e => setTodo({ ...todo, priority: e.target.value })}>{Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      </div>
      {todo.id && todo.status === 'done' && <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-done-on">完成日</label>
        <input id="todo-done-on" type="date" className={styles.input} value={todo.completed_on || ''} max={taipeiToday()} onChange={e => setTodo({ ...todo, completed_on: e.target.value })} />
        <span className={styles.hint}>{todo.original_completed ? '補登記較早完成的事，改成實際完成那天，點數表就會算在那一週。' : '不填就是今天；補登記上週做完的事，選實際完成那天，點數表就會算在那一週。'}</span>
      </div>}
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="todo-points">預估工時</label>
        <div className={page.pointsRow}>
          {partsPoints(todo.steps) ? <span className={page.partsTotal}>{partsPoints(todo.steps)} 小時（各負責人估點相加，在下面每格調整）</span>
            : <select id="todo-points" className={styles.input} value={todo.estimate_points || ''} onChange={e => setTodo({ ...todo, estimate_points: e.target.value })}>
              <option value="">交給 AI 估</option>
              {POINTS.map(n => <option key={n} value={n}>{n} 小時</option>)}
            </select>}
          {todo.id && canManage && isOpen(todo) && !partsPoints(todo.steps) && <button type="button" className={styles.btnSecondary} onClick={reestimate} disabled={estimating}><Bot size={14} />{estimating ? 'AI 估工時中…' : '請 AI 重估'}</button>}
        </div>
        {!partsPoints(todo.steps) && todo.original_points && String(todo.estimate_points) === String(todo.original_points) && <p className={styles.hint}>{todo.estimate_source === 'ai' ? `AI 預估 ${todo.original_points} 小時${todo.estimate_reason ? `：${todo.estimate_reason}` : ''}。未完成的任務改了標題或說明，會重新預估。` : '目前使用手動設定的工時。選「交給 AI 估」可以改回自動。'}</p>}
        {isOpen(todo) && !todo.original_points && !todo.estimate_points && <p className={styles.hint}>儲存後 AI 會自動預估工時，也可手動調整。</p>}
      </div>
    </fieldset>
    {todo.id && <StepsPanel todo={todo} people={people} colors={colors} canManage={canManage} send={send} onError={setError}
      onChanged={(fresh, text) => {
        // Parts change the assignee, status and estimate too; other unsaved edits in the form stay.
        setTodo(current => ({ ...current, steps: fresh.steps, steps_mode: fresh.steps_mode, status: fresh.status, assignee: assigneeValue(fresh),
          merged_into_id: fresh.merged_into_id, estimate_points: fresh.estimate_points || '', original_points: fresh.estimate_points || '',
          estimate_source: fresh.estimate_source, estimate_reason: fresh.estimate_reason }))
        setError(''); loadEvents(); onRefresh()
        if (text) setStepMessage(text)
      }} />}
    {stepMessage && <p className={styles.inlineMessage} role="status">{stepMessage}</p>}
    {events.length > 0 && <div className={page.history}><h3>變更紀錄</h3><ul>{events.map(ev => <li key={ev.id}>
      <span className={ev.by_ai ? page.ai : page.human}>{ev.by_ai && <Bot size={11} />}{ev.actor || (ev.action === 'imported' || ev.action === 'synced' ? 'Notion' : '系統')}</span>
      <span>{ev.action === 'created' ? '建立' : ev.action === 'imported' ? '從 Notion 匯入' : (ev.action === 'estimated' || ev.action === 'classified' ? 'AI ' : ev.action === 'scheduled' ? '自動補期限：' : ev.action === 'handoff' ? '交棒：' : ev.action === 'merged_away' ? '合併：' : '') + Object.entries(ev.changes).filter(([k]) => !HIDDEN_CHANGES.has(k)).map(([k, [a, b]]) => `${FIELD[k] || k}：${show(k, a)} → ${show(k, b)}`).join('；')}</span>
      {ev.undone ? <em>已復原</em> : canManage && !NOT_UNDOABLE.has(ev.action) && <button type="button" onClick={() => undo(ev)}><RotateCcw size={11} />{ev.action === 'created' || ev.action === 'imported' ? '取消這個待辦' : '復原'}</button>}
    </li>)}</ul></div>}
    {error && <p role="alert" className={styles.loginError}>{error}</p>}
    <div className={styles.modalActions}><button type="button" className={styles.btnSecondary} onClick={() => setTodo(null)}>關閉</button>{canManage && <button className={styles.btnPrimary} disabled={busy}>{busy ? '儲存中…' : '儲存'}</button>}</div>
  </form></div>
}
