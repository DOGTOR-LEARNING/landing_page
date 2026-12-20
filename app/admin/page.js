'use client'
import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, CalendarDays, Check, CircleDot, Lock, Play, Plus, RefreshCw, Trash2, X } from 'lucide-react'
import { NAV, NAV_GROUPS, adminFetch, permits, useAdmin } from './AdminWorkspace'
import { byUrgency, isOverdue, taipeiToday, weekRange } from './todos/filters.mjs'
import styles from './admin.module.css'
import ov from './overview.module.css'

// The overview starts with the signed-in person's own work: every open to-do that is theirs
// (or has a part that is theirs) on each board they can see, in progress first, the most
// urgent on top. Shortcuts to every page they can open come after, by sidebar section.
// 個人 is the person's private list: no board page, it is managed right here.
const BOARDS = [
  { key: 'personal', label: '個人', permission: 'admin.access', manage: 'admin.access', api: '/api/admin/personal-todos', page: null },
  { key: 'dogtor', label: 'Dogtor', permission: 'todos.view', manage: 'todos.manage', api: '/api/admin/todos', page: '/admin/todos' },
  { key: 'onigiri', label: '飯糰', permission: 'onigiri.todos', manage: 'onigiri.todos', api: '/api/admin/onigiri-todos', page: '/admin/onigiri-todos' },
]
const PRIORITY = { high: '高', low: '低' }
const SHORTCUTS_HIDDEN = new Set(['/admin', '/admin/settings', '/admin/team/roles'])

function greeting(now = new Date()) {
  const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Taipei', hour: 'numeric', hourCycle: 'h23' }).format(now))
  return hour < 11 ? '早安' : hour < 18 ? '午安' : '晚安'
}
function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000)
}
function dueLabel(todo, today) {
  if (!todo.due_date) return null
  const days = daysBetween(today, todo.due_date)
  if (days < 0) return { text: `逾期 ${-days} 天`, tone: 'late' }
  if (days === 0) return { text: '今天到期', tone: 'soon' }
  if (days === 1) return { text: '明天到期', tone: 'soon' }
  return { text: todo.due_date.slice(5).replace('-', '/'), tone: '' }
}

export default function Overview() {
  const { user } = useAdmin()
  if (!user) return null
  return <>
    <section className={ov.greeting}>
      <div><p className={ov.hello}>{greeting()}，{user.display_name}</p><h2>這是你現在該做的事</h2></div>
      <img src="/question-corgi.png" alt="" />
    </section>
    <MyTodos user={user} />
    <Shortcuts user={user} />
  </>
}

function MyTodos({ user }) {
  const boards = BOARDS.filter(b => user.permissions.includes(b.permission))
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null)
  const [editing, setEditing] = useState(null)
  const load = useCallback(async () => {
    try {
      const lists = await Promise.all(boards.map(async board => {
        const response = await adminFetch(`${board.api}?mine=true&status=todo,doing`, { cache: 'no-store' })
        const data = await response.json()
        if (!response.ok || !data.success) throw new Error(data.message || '待辦載入失敗')
        return data.data.map(todo => ({ ...todo, board }))
      }))
      setItems(lists.flat()); setError('')
    } catch (e) { setError(e.message); setItems(current => current || []) }
  }, [boards.map(b => b.key).join()]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); const timer = setInterval(load, 60000); return () => clearInterval(timer) }, [load])

  async function move(todo, status) {
    setBusy(`${todo.board.key}:${todo.id}`)
    try {
      const response = await adminFetch(`${todo.board.api}/${todo.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || data.success === false) throw new Error(data.message || '更新失敗')
      await load()
    } catch (e) { setError(e.message) } finally { setBusy(null) }
  }

  if (!boards.length) return null
  const today = taipeiToday()
  const week = weekRange(today)
  const all = items || []
  const doing = all.filter(t => t.status === 'doing').sort(byUrgency(today))
  const todo = all.filter(t => t.status === 'todo').sort(byUrgency(today))
  const overdue = all.filter(t => isOverdue(t, today)).length
  const thisWeek = all.filter(t => t.due_date && t.due_date >= today && t.due_date <= week.end).length

  const row = t => {
    const due = dueLabel(t, today)
    // On a to-do split into parts, the parts that are still this person's.
    const mine = (t.steps || []).filter(s => s.assignee?.id === user.id && s.status !== 'done')
    const canMove = user.permissions.includes(t.board.manage) && !t.steps?.length
    const key = `${t.board.key}:${t.id}`
    const Main = t.board.page ? Link : 'button'
    const open = t.board.page ? { href: `${t.board.page}?todo=${t.id}` } : { type: 'button', onClick: () => setEditing(t) }
    return <li key={key} className={ov.item}>
      <Main {...open} className={ov.itemMain}>
        <span className={ov.itemTop}>
          {boards.length > 1 && <span className={`${ov.board} ${ov[t.board.key]}`}>{t.board.key === 'personal' && <Lock size={10} />}{t.board.label}</span>}
          {PRIORITY[t.priority] && <span className={`${ov.priority} ${ov[t.priority]}`}>{PRIORITY[t.priority]}優先</span>}
          {due && <span className={`${ov.due} ${due.tone ? ov[due.tone] : ''}`}><CalendarDays size={12} />{due.text}</span>}
        </span>
        <strong>{t.title}</strong>
        {mine.length > 0 && <span className={ov.part}>你負責：{mine.map(s => s.title).join('、')}</span>}
      </Main>
      {canMove && <span className={ov.actions}>
        {t.status === 'todo' && <button type="button" disabled={busy === key} onClick={() => move(t, 'doing')}><Play size={12} />開始</button>}
        <button type="button" disabled={busy === key} onClick={() => move(t, 'done')}><Check size={13} />完成</button>
      </span>}
    </li>
  }

  return <section className={ov.mine} aria-labelledby="my-todos">
    <header className={ov.mineHead}>
      <h2 id="my-todos">我的待辦</h2>
      <div className={ov.stats}>
        <span><b>{doing.length}</b>進行中</span>
        <span><b>{todo.length}</b>未開始</span>
        <span className={overdue ? ov.statLate : ''}><b>{overdue}</b>已逾期</span>
        <span><b>{thisWeek}</b>本週到期</span>
      </div>
      <button type="button" className={ov.refresh} onClick={load} aria-label="重新整理" title="重新整理"><RefreshCw size={15} /></button>
    </header>
    <QuickAdd onAdded={load} onError={setError} />
    {error && <p role="alert" className={styles.loginError}>{error}</p>}
    {items === null ? <p className={ov.empty}>正在整理你的待辦…</p>
      : !all.length ? <p className={ov.empty}>目前沒有你還沒完成的待辦。可以在上面記下自己的事，或到{boards.filter(b => b.page).map((b, i) => <span key={b.key}>{i > 0 && '或'}<Link href={b.page}>{b.label} 待辦</Link></span>)}看看團隊在做什麼。</p>
        : <div className={ov.columns}>
          <div><h3><CircleDot size={15} className={ov.doingDot} />進行中 <span>{doing.length}</span></h3>
            {doing.length ? <ul>{doing.map(row)}</ul> : <p className={ov.none}>沒有進行中的事，從右邊挑一件開始吧。</p>}</div>
          <div><h3><CircleDot size={15} className={ov.todoDot} />未開始 <span>{todo.length}</span></h3>
            {todo.length ? <ul>{todo.map(row)}</ul> : <p className={ov.none}>沒有排隊中的待辦。</p>}</div>
        </div>}
    <footer className={ov.mineFoot}><span className={ov.privateNote}><Lock size={12} />「個人」待辦只有你自己看得到</span>{boards.filter(b => b.page).map(b => <Link key={b.key} href={`${b.page}?who=me`}>打開 {b.label} 待辦看板 →</Link>)}</footer>
    {editing && <PersonalDialog todo={editing} user={user} onClose={() => setEditing(null)} onChanged={async () => { setEditing(null); await load() }} />}
  </section>
}

const PERSONAL_API = '/api/admin/personal-todos'
async function call(url, method, body) {
  const response = await adminFetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.success === false) throw new Error(data.message || '操作失敗，請稍後再試')
  return data
}

// One line to jot down a personal to-do: a title, and optionally a due date and priority.
function QuickAdd({ onAdded, onError }) {
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [priority, setPriority] = useState('normal')
  const [busy, setBusy] = useState(false)
  async function add(e) {
    e.preventDefault()
    if (!title.trim() || busy) return
    setBusy(true)
    try {
      await call(PERSONAL_API, 'POST', { title: title.trim(), due_date: due || null, priority })
      setTitle(''); setDue(''); setPriority('normal'); onError('')
      await onAdded()
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }
  return <form className={ov.quickAdd} onSubmit={add}>
    <Plus size={17} className={ov.quickPlus} aria-hidden="true" />
    <input className={ov.quickTitle} value={title} maxLength={200} onChange={e => setTitle(e.target.value)} placeholder="記下一件自己的事，按 Enter 新增" aria-label="新增個人待辦" />
    <input type="date" className={ov.quickDate} value={due} onChange={e => setDue(e.target.value)} aria-label="期限" title="期限（可不填）" />
    <select className={ov.quickPriority} value={priority} onChange={e => setPriority(e.target.value)} aria-label="優先順序"><option value="high">高優先</option><option value="normal">一般</option><option value="low">低優先</option></select>
    <button className={styles.btnPrimary} disabled={busy || !title.trim()}>{busy ? '新增中…' : '新增'}</button>
  </form>
}

function PersonalDialog({ todo, user, onClose, onChanged }) {
  const [form, setForm] = useState({ title: todo.title, description: todo.description || '', due_date: todo.due_date || '', priority: todo.priority, status: todo.status })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async action => {
    setBusy(true); setError('')
    try { await action(); await onChanged() } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  const save = e => { e.preventDefault(); run(() => call(`${PERSONAL_API}/${todo.id}`, 'PATCH', { ...form, description: form.description || null, due_date: form.due_date || null })) }
  const remove = () => { if (window.confirm(`刪除「${todo.title}」？刪除後無法復原。`)) run(() => call(`${PERSONAL_API}/${todo.id}`, 'DELETE')) }
  const targets = [['dogtor', 'Dogtor 待辦', 'todos.manage'], ['onigiri', '飯糰待辦', 'onigiri.todos']].filter(([, , p]) => user.permissions.includes(p))
  const moveTo = (board, label) => { if (window.confirm(`把「${todo.title}」移到${label}？會變成團隊看得到的待辦，負責人是你。`)) run(() => call(`${PERSONAL_API}/${todo.id}/move`, 'POST', { board })) }
  return <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="personal-todo-title"><form className={`${styles.modal} ${styles.employeeModal}`} onSubmit={save}>
    <button type="button" className={styles.modalClose} onClick={onClose} aria-label="關閉"><X size={18} /></button>
    <h2 id="personal-todo-title">個人待辦</h2>
    <p className={styles.hint}><Lock size={12} /> 只有你自己看得到</p>
    <div className={styles.form}>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="pt-title">標題</label><input id="pt-title" className={styles.input} required maxLength={200} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="pt-desc">說明</label><textarea id="pt-desc" className={styles.textarea} rows={3} maxLength={4000} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
      <div className={styles.formColumns}>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="pt-due">期限</label><input id="pt-due" type="date" className={styles.input} value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} /></div>
        <div className={styles.fieldGroup}><label className={styles.label} htmlFor="pt-priority">優先順序</label><select id="pt-priority" className={styles.input} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option value="high">高</option><option value="normal">中</option><option value="low">低</option></select></div>
      </div>
      <div className={styles.fieldGroup}><label className={styles.label} htmlFor="pt-status">狀態</label><select id="pt-status" className={styles.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option value="todo">未開始</option><option value="doing">進行中</option><option value="done">完成</option><option value="cancelled">取消</option></select></div>
    </div>
    {targets.length > 0 && <div className={ov.moveRow}><span>想讓團隊一起追？</span>{targets.map(([board, label]) => <button key={board} type="button" className={styles.btnSecondary} disabled={busy} onClick={() => moveTo(board, label)}>{`移到${/^[A-Za-z]/.test(label) ? ' ' : ''}${label}`}</button>)}</div>}
    {error && <p role="alert" className={styles.loginError}>{error}</p>}
    <div className={styles.modalActions}>
      <button type="button" className={`${styles.btnSecondary} ${ov.deleteButton}`} disabled={busy} onClick={remove}><Trash2 size={14} />刪除</button>
      <button type="button" className={styles.btnSecondary} onClick={onClose}>關閉</button>
      <button className={styles.btnPrimary} disabled={busy}>{busy ? '儲存中…' : '儲存'}</button>
    </div>
  </form></div>
}

function Shortcuts({ user }) {
  const sections = NAV_GROUPS.map(group => ({
    ...group,
    items: NAV.filter(item => (item.group || 'home') === group.key && !SHORTCUTS_HIDDEN.has(item.href) && permits(user, item.permission, item)),
  })).filter(group => group.items.length)
  if (!sections.length) return null
  return <section aria-labelledby="shortcuts">
    <div className={styles.sectionHeading}><h2 id="shortcuts">功能捷徑</h2><span>你可以使用的功能</span></div>
    {sections.map(group => <div key={group.key} className={ov.shortcutGroup}>
      {group.title && <h3>{group.title}</h3>}
      <div className={ov.shortcutGrid}>{group.items.map(({ href, title, desc, icon: Icon }) => <Link href={href} key={href} className={ov.shortcut}>
        <span className={ov.shortcutIcon}><Icon size={19} /></span>
        <span className={ov.shortcutText}><strong>{title}</strong><span>{desc}</span></span>
        <ArrowUpRight size={16} className={ov.shortcutArrow} />
      </Link>)}</div>
    </div>)}
  </section>
}
