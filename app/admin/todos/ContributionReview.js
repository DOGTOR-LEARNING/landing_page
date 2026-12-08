'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import styles from '../admin.module.css'
import page from './todos.module.css'
import { taipeiToday, weekRange } from './filters.mjs'
import Avatar from './Avatar'
import { MAX_POINTS, defaultContributors, fillPoints, pointsLimit } from './contributions.mjs'
import AreaTag from './AreaTag'
import { AREA_STYLE, groupByArea } from './whiteboard.mjs'

const POINTS = Array.from({ length: MAX_POINTS }, (_, index) => index + 1) // 1–10; a task worth nothing is「不計點」
// One tap each in the reason box; several can be combined.
export const QUICK_REASONS = ['一致通過', '符合估點', '超出預期', '品質很好', '花的時間比預期多', '只完成一部分', '需要再修正']
const DEFAULT_REASON = '一致通過'
const NO_POINTS_REASON = '不計點'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const dateLabel = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric' })
const formatDate = value => dateLabel.format(new Date(value.length === 10 ? `${value}T00:00:00+08:00` : value))
const sumPoints = allocations => allocations.reduce((total, item) => total + (Number(item.points) || 0), 0)
const timeLabel = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const STATUS = { todo: '待辦', doing: '進行中', done: '完成', cancelled: '取消' }
const PRIORITY = { high: '高', normal: '中', low: '低' }
const FIELD = { title: '標題', description: '說明', status: '狀態', priority: '優先', assignee_user_id: '負責員工', assignee_agent_id: '負責 AI', due_date: '期限', start_date: '開始日', external_assignee: '負責人（Notion）', estimate_points: '預估點數', contribution: '貢獻點數' }
const HIDDEN_CHANGES = new Set(['estimate_source', 'estimate_reason'])
const ACTION = { created: '建立任務', imported: '從 Notion 匯入', synced: 'Notion 同步', estimated: '預估', pm_progress: '回報進度' }

// The first estimate a task ever had, before anyone changed it.
export function originalEstimate(events) {
  const first = [...events].sort((a, b) => a.id - b.id).find(event => event.changes?.estimate_points?.[1])
  return first ? Number(first.changes.estimate_points[1]) : null
}

function describe(key, value, names) {
  if (value === null || value === '' || value === undefined) return '（空）'
  if (key === 'contribution') return `${value.allocations.map(item => `${names.get(item.user_id) || `#${item.user_id}`} ${item.points} 點`).join('、')}`
  if (key === 'status') return STATUS[value] || value
  if (key === 'priority') return PRIORITY[value] || value
  if (key === 'assignee_user_id') return names.get(value) || `#${value}`
  if (key === 'assignee_agent_id') return `AI #${value}`
  if (key === 'estimate_points') return `${value} 點`
  if (key.endsWith('_date')) return formatDate(String(value))
  const text = String(value).replace(/\s+/g, ' ')
  return text.length > 80 ? `${text.slice(0, 80)}…` : text
}

function changeLines(event, names) {
  if (event.action === 'created' || event.action === 'imported') return []
  return Object.entries(event.changes || {}).filter(([key]) => !HIDDEN_CHANGES.has(key)).map(([key, [before, after]]) =>
    key === 'description' || key === 'title' ? `${FIELD[key]}改為「${describe(key, after, names)}」` : `${FIELD[key] || key}：${describe(key, before, names)} → ${describe(key, after, names)}`)
}

// Kept across view switches: going back to a week shows what was already loaded while a
// fresh copy loads quietly behind it.
const weekCache = new Map() // week_start -> data
const historyCache = new Map() // todo id -> { stamp, events }
const POLL_EVERY = 15000 // a teammate's new score shows up within this long
const reviewStamp = review => review ? JSON.stringify([review.allocations, review.reason]) : ''
const historyStamp = task => `${task.todo.updated_at || ''}|${task.completed_at || ''}`

export default function ContributionReview({ api, send, canManage, onOpenTodo, colors = {}, areas = [] }) {
  const [offset, setOffset] = useState(0)
  const [, setTick] = useState(0)
  const [errors, setErrors] = useState({})
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [flash, setFlash] = useState(() => new Set())
  const savedByMe = useRef(new Set())
  const week = weekRange(taipeiToday(Date.now() + offset * WEEK_MS))
  const data = weekCache.get(week.start)
  const error = errors[week.start]

  const refresh = useCallback(async (weekStart, signal) => {
    try {
      const { data: fresh } = await api(`/api/admin/todos/contributions?week_start=${weekStart}`, { signal })
      if (signal?.aborted) return
      const before = weekCache.get(weekStart)
      weekCache.set(weekStart, fresh)
      setErrors(current => current[weekStart] ? { ...current, [weekStart]: null } : current)
      setTick(value => value + 1)
      if (!before) return
      // Point out scores someone else just gave or changed.
      const old = new Map(before.tasks.map(task => [task.todo.id, reviewStamp(task.review)]))
      const changed = fresh.tasks.filter(task => task.review && old.has(task.todo.id) && old.get(task.todo.id) !== reviewStamp(task.review))
      const theirs = changed.filter(task => !savedByMe.current.delete(task.todo.id))
      if (!changed.length) return
      setFlash(new Set(changed.map(task => task.todo.id)))
      setTimeout(() => setFlash(new Set()), 2400)
      if (theirs.length) setMessage(theirs.length === 1 ? `${theirs[0].review.reviewer} 剛更新了「${theirs[0].todo.title}」的評分` : `${theirs.length} 件任務的評分剛被更新`)
    } catch (error) {
      if (!signal?.aborted && !weekCache.has(weekStart)) setErrors(current => ({ ...current, [weekStart]: error.message }))
    }
  }, [api])

  // Load the week (cached copy first), then keep it in step with teammates while the tab is visible.
  useEffect(() => {
    const controller = new AbortController()
    const poll = () => { if (document.visibilityState === 'visible') refresh(week.start, controller.signal) }
    refresh(week.start, controller.signal).then(() => {
      const previous = weekRange(taipeiToday(Date.parse(`${week.start}T12:00:00+08:00`) - WEEK_MS)).start
      if (!controller.signal.aborted && !weekCache.has(previous)) refresh(previous, controller.signal)
    })
    const timer = setInterval(poll, POLL_EVERY)
    document.addEventListener('visibilitychange', poll)
    return () => { controller.abort(); clearInterval(timer); document.removeEventListener('visibilitychange', poll) }
  }, [refresh, week.start])

  // Progress history for tasks still waiting for a score, fetched once per task until the task changes.
  const historyKey = data?.tasks.filter(task => !task.review).map(task => `${task.todo.id}:${historyStamp(task)}`).join(',') || ''
  useEffect(() => {
    const tasks = (weekCache.get(week.start)?.tasks || []).filter(task => !task.review && historyCache.get(task.todo.id)?.stamp !== historyStamp(task))
    if (!tasks.length) return
    const controller = new AbortController()
    Promise.all(tasks.map(task => api(`/api/admin/todos/${task.todo.id}/events`, { signal: controller.signal })
      .then(({ data }) => historyCache.set(task.todo.id, { stamp: historyStamp(task), events: data }))
      .catch(() => { if (!controller.signal.aborted && !historyCache.has(task.todo.id)) historyCache.set(task.todo.id, { stamp: '', events: null }) })))
      .then(() => { if (!controller.signal.aborted) setTick(value => value + 1) })
    return () => controller.abort()
  }, [api, week.start, historyKey])
  const history = id => historyCache.get(id)?.events

  const members = new Map(data?.members.map(member => [member.id, member.name]))
  const person = id => ({ type: 'user', id, name: members.get(id) || `#${id}` })
  const pending = data?.tasks.filter(task => !task.review).length

  function changeWeek(next) {
    setMessage('')
    setEditing(null)
    setOffset(next)
  }

  return <div className={page.contributionView}>
    <section className={styles.tableCard} aria-labelledby="contributions-title">
      <div className={`${styles.tableToolbar} ${page.contributionToolbar}`}>
        <div><h2 id="contributions-title">每週貢獻點數</h2><p>按任務完成週統計（台灣時間）。點數取自審核紀錄，待評分的任務會另列；其他人改的評分會自動同步。</p></div>
        <div className={page.weekControl}>
          <button type="button" className={styles.smallButton} onClick={() => changeWeek(offset - 1)} aria-label="上一週"><ChevronLeft size={16} /></button>
          <span aria-live="polite">{week.start.slice(0, 4)} 年 {formatDate(week.start)}–{formatDate(week.end)}</span>
          <button type="button" className={styles.smallButton} disabled={offset === 0} onClick={() => changeWeek(offset + 1)} aria-label="下一週"><ChevronRight size={16} /></button>
          {offset !== 0 && <button type="button" className={styles.smallButton} onClick={() => changeWeek(0)}>回本週</button>}
        </div>
      </div>
      {!data && !error && <p className={styles.emptyState} role="status">正在載入點數表…</p>}
      {!data && error && <div className={styles.emptyState}><p role="alert">{error}</p><button type="button" className={styles.btnSecondary} onClick={() => refresh(week.start)}>重新載入</button></div>}
      {data && <>
        <table className={`${styles.dataTable} ${page.contributionTable}`} aria-label="各成員本週點數">
          <thead><tr><th scope="col">成員</th><th scope="col">已評任務</th><th scope="col">待評任務</th><th scope="col">貢獻點數</th></tr></thead>
          <tbody>{data.members.map(member => <tr key={member.id}>
            <th scope="row"><span className={page.contributionMember}><Avatar assignee={person(member.id)} colors={colors} size={28} title="" />{member.name}</span></th>
            <td>{member.reviewed}</td><td>{member.pending}</td><td><strong>{member.points} 點</strong></td>
          </tr>)}</tbody>
        </table>
        {data.unassigned > 0 && <p className={page.contributionFootnote}>{data.unassigned} 件待評任務尚無可列入統計的負責人，可在評分時指定貢獻者。</p>}
      </>}
    </section>

    {message && <p className={styles.inlineMessage} role="status">{message}</p>}
    {data && <section className={styles.tableCard} aria-labelledby="contribution-tasks-title">
      <div className={`${styles.tableToolbar} ${page.contributionToolbar}`}>
        <div><h2 id="contribution-tasks-title">任務審核明細</h2><p>{data.tasks.length} 件任務 · {pending} 件待評 · 依分類排列，相關的任務放在一起比較</p></div>
      </div>
      {data.tasks.length === 0 ? <p className={styles.emptyState}>這一週沒有完成的任務。</p> : <ul className={page.contributionTasks}>
        {groupByArea(data.tasks, areas, task => task.todo.area_id).flatMap(group => {
          const scored = group.items.filter(task => task.review)
          const style = AREA_STYLE[group.top?.key] || AREA_STYLE.dogtor
          return [<li key={`area-${group.area?.id ?? 'none'}`} className={page.contributionGroup} style={{ borderLeft: `4px solid ${group.area ? style.ink : '#c3ccd5'}` }}>
            {group.area ? <><span className={page.contributionGroupArea} style={{ color: style.ink }}>{group.top?.name}</span><strong>{group.area.name}</strong></> : <strong>未分類</strong>}
            <em>{group.items.length} 件{scored.length ? ` · 已評 ${scored.reduce((n, task) => n + sumPoints(task.review.allocations), 0)} 點` : ''}{scored.length < group.items.length ? ` · ${group.items.length - scored.length} 件待評` : ''}</em>
          </li>, ...group.items.map(task => (
          <li key={task.todo.id} className={`${page.contributionTask} ${flash.has(task.todo.id) ? page.contributionFlash : ''}`}>
            <div>
              <button type="button" className={`${page.linkButton} ${page.contributionTaskName}`} onClick={() => onOpenTodo(task.todo)}>#{task.todo.id} {task.todo.title}</button>
              <p className={page.contributionMeta}><Avatar assignee={task.todo.assignee} colors={colors} size={20} />{formatDate(task.completed_at)} 完成 · {task.todo.assignee?.name || '未指派'}{task.todo.status !== 'done' && ' · 任務狀態已變更'}</p>
              {!task.review && <TaskHistory events={history(task.todo.id)} names={members} />}
            </div>
            <div>
              {task.review ? <>
                <strong>{task.review.allocations.length ? `${sumPoints(task.review.allocations)} 點` : '不計點'}</strong>
                <p className={page.contributionAllocations}>{task.review.allocations.map(item => <span key={item.user_id}><Avatar assignee={person(item.user_id)} colors={colors} size={20} title="" />{members.get(item.user_id)} {item.points} 點</span>)}</p>
                <p className={page.contributionReason}>{task.review.reason}</p>
                <p>評分人 {task.review.reviewer}</p>
              </> : <>
                <span className={page.pointsPending}>待評分</span>
                <EstimateNote todo={task.todo} events={history(task.todo.id)} />
              </>}
            </div>
            {canManage && <button type="button" className={styles.smallButton} onClick={() => setEditing(task)} aria-label={`${task.review ? '調整評分' : '評分'}：${task.todo.title}`}>{task.review ? '調整評分' : '評分'}</button>}
          </li>
        ))]
        })}
      </ul>}
    </section>}

    {editing && data && <ReviewDialog task={editing} estimate={editing.todo.estimate_points || null} members={data.members} colors={colors} week={week.start} send={send} onClose={() => setEditing(null)}
      onSaved={text => { savedByMe.current.add(editing.todo.id); setEditing(null); setMessage(text || '貢獻點數已儲存'); refresh(week.start) }} />}
  </div>
}

function EstimateNote({ todo, events }) {
  const now = todo.estimate_points || null
  const original = events ? originalEstimate(events) ?? now : now
  if (!now) return <p>沒有預估點數</p>
  return <p className={page.contributionEstimate}>估點 <strong>{now} 點</strong>{original && original !== now && `（原預估 ${original} 點）`}
    {todo.estimate_source === 'ai' && todo.estimate_reason && <span>AI：{todo.estimate_reason}</span>}</p>
}

function TaskHistory({ events, names }) {
  if (events === undefined) return <p className={page.contributionHistoryNote}>正在載入進度紀錄…</p>
  if (events === null) return <p className={page.contributionHistoryNote}>進度紀錄載入失敗</p>
  const rows = [...events].filter(event => event.action !== 'contribution').sort((a, b) => a.id - b.id)
    .map(event => ({ event, lines: changeLines(event, names) }))
    .filter(({ event, lines }) => lines.length || event.action === 'created' || event.action === 'imported')
  if (!rows.length) return <p className={page.contributionHistoryNote}>沒有進度紀錄</p>
  return <ol className={page.contributionHistory} aria-label="進度紀錄">
    {rows.map(({ event, lines }) => <li key={event.id} className={event.undone ? page.contributionUndone : undefined}>
      <time dateTime={event.created_at}>{event.created_at ? timeLabel.format(new Date(event.created_at)) : ''}</time>
      <span><b>{event.actor || (event.action === 'imported' || event.action === 'synced' ? 'Notion' : '系統')}</b>
        {' '}{ACTION[event.action] && (lines.length ? `${ACTION[event.action]}：` : ACTION[event.action])}{lines.join('；')}{event.undone && '（已復原）'}</span>
    </li>)}
  </ol>
}

function ReviewDialog({ task, estimate, members, colors, week, send, onClose, onSaved }) {
  const previous = task.review?.allocations || []
  const selectable = members.filter(member => member.selectable || previous.some(item => item.user_id === member.id))
  const [rows, setRows] = useState(() => previous.length ? previous.map(item => ({ user_id: item.user_id, points: item.points }))
    : defaultContributors(task.todo, selectable))
  const limit = pointsLimit(task.todo)
  const [reason, setReason] = useState(task.review?.reason || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const total = sumPoints(rows)
  const others = selectable.filter(member => !rows.some(row => row.user_id === member.id))
  const nameOf = id => members.find(member => member.id === id)?.name || `#${id}`

  const setPoints = (id, points) => setRows(current => current.map(row => row.user_id === id ? { ...row, points } : row))

  async function submit(allocations, text, done) {
    setError('')
    setBusy(true)
    try {
      await send(`/api/admin/todos/${task.todo.id}/contribution`, 'PUT', { week_start: week, reason: text, allocations })
      onSaved(done)
    } catch (error) { setError(error.message) }
    finally { setBusy(false) }
  }

  // Unpicked points default to the latest estimate, an empty reason to「一致通過」.
  function save(event) {
    event.preventDefault()
    if (!rows.length) { setError('請先選擇貢獻者，或按「不計點」。'); return }
    const filled = fillPoints(rows, estimate)
    if (!filled) { setError(estimate ? '估點剩下的點數不夠分給沒選點的人（每人至少 1 點），請為他們選擇點數。' : '這項任務沒有估點，請選擇點數。'); return }
    const sum = sumPoints(filled)
    if (sum < 1 || sum > limit) { setError(`這項任務的總點數要介於 1–${limit} 點${limit > MAX_POINTS ? '（每人最多 10 點）' : ''}。`); return }
    submit(filled.map(row => ({ user_id: row.user_id, points: Number(row.points) })), reason.trim() || DEFAULT_REASON)
  }

  function noPoints() {
    submit([], reason.trim() || NO_POINTS_REASON, '已標記為不計點')
  }

  async function sendBack() {
    setError('')
    setBusy(true)
    try {
      await send(`/api/admin/todos/${task.todo.id}`, 'PATCH', { status: 'doing' })
      onSaved('已退回進行中')
    } catch (error) { setError(error.message) }
    finally { setBusy(false) }
  }

  const addReason = text => setReason(current => current.includes(text) ? current : current.trim() ? `${current.trim()}，${text}` : text)
  const guessed = rows.some(row => row.points === '') && estimate ? fillPoints(rows, estimate) : null
  const fallback = Boolean(guessed)

  return <div className={styles.modalOverlay}>
    <form className={`${styles.modal} ${styles.employeeModal} ${page.reviewModal}`} role="dialog" aria-modal="true" aria-labelledby="contribution-review-title" onSubmit={save}>
      <button type="button" className={styles.modalClose} disabled={busy} onClick={onClose} aria-label="關閉"><X size={18} /></button>
      <h2 id="contribution-review-title">#{task.todo.id} {task.todo.title}</h2>
      <p className={styles.hint}>每項成果共 1–10 點，多人協作時可在同一項任務內分配。{estimate ? ` 目前估點 ${estimate} 點（橘色虛線）；沒選點數直接評分，就照估點給分。` : ''}</p>
      <div className={styles.form}>
        {rows.length === 0 && <p className={page.reviewEmpty}>從下方選擇貢獻者。</p>}
        {rows.map(row => <div className={page.reviewRow} key={row.user_id}>
          <span className={page.reviewWho}><Avatar assignee={{ type: 'user', id: row.user_id, name: nameOf(row.user_id) }} colors={colors} size={30} title="" /><span>{nameOf(row.user_id)}</span></span>
          <div className={page.pointPicker} role="radiogroup" aria-label={`${nameOf(row.user_id)} 的點數`}>
            {POINTS.map(points => <button key={points} type="button" role="radio" aria-checked={row.points === points} disabled={busy}
              className={`${page.pointChoice} ${row.points === points ? page.pointChoiceActive : ''} ${estimate === points && row.points !== points ? page.pointChoiceEstimate : ''}`}
              title={estimate === points ? '目前估點' : undefined} onClick={() => setPoints(row.user_id, points)}>{points}</button>)}
          </div>
          <button className={page.reviewRemove} type="button" disabled={busy} aria-label={`移除 ${nameOf(row.user_id)}`} onClick={() => setRows(current => current.filter(item => item.user_id !== row.user_id))}><X size={14} /></button>
        </div>)}
        {others.length > 0 && <div className={page.reviewAdd}>
          <span><Plus size={13} />{rows.length ? '加入貢獻者' : '貢獻者'}</span>
          {others.map(member => <button key={member.id} type="button" className={page.reviewAddPerson} disabled={busy} onClick={() => setRows(current => [...current, { user_id: member.id, points: '' }])}>
            <Avatar assignee={{ type: 'user', id: member.id, name: member.name }} colors={colors} size={22} title="" />{member.name}
          </button>)}
        </div>}
        <div className={page.contributionParts}>
          <span />
          <strong className={total > limit ? page.reviewOver : undefined}>總計 {fallback ? `${sumPoints(guessed)}（照估點分）` : total} / {limit} 點</strong>
        </div>
        <label className={styles.fieldGroup}><span className={styles.label}>評分理由</span>
          <div className={page.quickReasons}>{QUICK_REASONS.map(text => <button key={text} type="button" disabled={busy}
            className={`${page.quickReason} ${reason.includes(text) ? page.quickReasonActive : ''}`} onClick={() => addReason(text)}>{text}</button>)}</div>
          <textarea className={styles.textarea} rows={3} maxLength={500} value={reason} disabled={busy} onChange={event => setReason(event.target.value)} placeholder={`不填就寫「${DEFAULT_REASON}」`} />
        </label>
        {error && <p className={styles.loginError} role="alert">{error}</p>}
      </div>
      <div className={styles.modalActions}>
        {!task.review && task.todo.status === 'done' && <button type="button" className={`${styles.btnSecondary} ${page.reviewSideAction}`} disabled={busy} onClick={sendBack}>退回進行中</button>}
        <button type="button" className={styles.btnSecondary} disabled={busy} onClick={noPoints}>不計點</button>
        <button type="button" className={styles.btnSecondary} disabled={busy} onClick={onClose}>取消</button>
        <button className={styles.btnPrimary} disabled={busy}>{busy ? '儲存中…' : '評分'}</button>
      </div>
    </form>
  </div>
}
