'use client'
import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react'
import styles from '../admin.module.css'
import page from './todos.module.css'
import { taipeiToday, weekRange } from './filters.mjs'

const MAX_POINTS = 10
const POINTS = Array.from({ length: MAX_POINTS }, (_, index) => index + 1)
const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const dateLabel = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric' })
const formatDate = value => dateLabel.format(new Date(value.length === 10 ? `${value}T00:00:00+08:00` : value))
const sumPoints = allocations => allocations.reduce((total, item) => total + (Number(item.points) || 0), 0)

export default function ContributionReview({ api, send, canManage, onOpenTodo }) {
  const [offset, setOffset] = useState(0)
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState(null)
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const week = weekRange(taipeiToday(Date.now() + offset * WEEK_MS))

  useEffect(() => {
    const controller = new AbortController()
    api(`/api/admin/todos/contributions?week_start=${week.start}`, { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setResult({ week: week.start, revision, data }) })
      .catch(error => { if (!controller.signal.aborted) setResult({ week: week.start, revision, error: error.message }) })
    return () => controller.abort()
  }, [api, week.start, revision])

  const current = result?.week === week.start && result.revision === revision ? result : null
  const data = current?.data
  const members = new Map(data?.members.map(member => [member.id, member.name]))
  const pending = data?.tasks.filter(task => !task.review).length

  function changeWeek(next) {
    setMessage('')
    setEditing(null)
    setOffset(next)
  }

  return <div className={page.contributionView}>
    <section className={styles.tableCard} aria-labelledby="contributions-title">
      <div className={`${styles.tableToolbar} ${page.contributionToolbar}`}>
        <div><h2 id="contributions-title">每週貢獻點數</h2><p>按任務完成週統計（台灣時間）。點數取自審核紀錄，待評分的任務會另列。</p></div>
        <div className={page.weekControl}>
          <button type="button" className={styles.smallButton} onClick={() => changeWeek(offset - 1)} aria-label="上一週"><ChevronLeft size={16} /></button>
          <span aria-live="polite">{week.start.slice(0, 4)} 年 {formatDate(week.start)}–{formatDate(week.end)}</span>
          <button type="button" className={styles.smallButton} disabled={offset === 0} onClick={() => changeWeek(offset + 1)} aria-label="下一週"><ChevronRight size={16} /></button>
          {offset !== 0 && <button type="button" className={styles.smallButton} onClick={() => changeWeek(0)}>回本週</button>}
        </div>
      </div>
      {!current && <p className={styles.emptyState} role="status">正在載入點數表…</p>}
      {current?.error && <div className={styles.emptyState}><p role="alert">{current.error}</p><button type="button" className={styles.btnSecondary} onClick={() => setRevision(value => value + 1)}>重新載入</button></div>}
      {data && <>
        <table className={`${styles.dataTable} ${page.contributionTable}`} aria-label="各成員本週點數">
          <thead><tr><th scope="col">成員</th><th scope="col">已評任務</th><th scope="col">待評任務</th><th scope="col">貢獻點數</th></tr></thead>
          <tbody>{data.members.map(member => <tr key={member.id}>
            <th scope="row">{member.name}</th><td>{member.reviewed}</td><td>{member.pending}</td><td><strong>{member.points} 點</strong></td>
          </tr>)}</tbody>
        </table>
        {data.unassigned > 0 && <p className={page.contributionFootnote}>{data.unassigned} 件待評任務尚無可列入統計的負責人，可在評分時指定貢獻者。</p>}
      </>}
    </section>

    {message && <p className={styles.inlineMessage} role="status">{message}</p>}
    {data && <section className={styles.tableCard} aria-labelledby="contribution-tasks-title">
      <div className={`${styles.tableToolbar} ${page.contributionToolbar}`}>
        <div><h2 id="contribution-tasks-title">任務審核明細</h2><p>{data.tasks.length} 件任務 · {pending} 件待評</p></div>
      </div>
      {data.tasks.length === 0 ? <p className={styles.emptyState}>這一週沒有完成的任務。</p> : <ul className={page.contributionTasks}>
        {data.tasks.map(task => (
          <li key={task.todo.id} className={page.contributionTask}>
            <div>
              <button type="button" className={`${page.linkButton} ${page.contributionTaskName}`} onClick={() => onOpenTodo(task.todo)}>#{task.todo.id} {task.todo.title}</button>
              <p>{formatDate(task.completed_at)} 完成 · {task.todo.assignee?.name || '未指派'}{task.todo.status !== 'done' && ' · 任務狀態已變更'}</p>
            </div>
            <div>
              {task.review ? <>
                <strong>{sumPoints(task.review.allocations)} 點</strong>
                <p>{task.review.allocations.map(item => `${members.get(item.user_id)} ${item.points} 點`).join(' · ')}</p>
                <p className={page.contributionReason}>{task.review.reason}</p>
                <p>評分人 {task.review.reviewer}</p>
              </> : <span className={page.pointsPending}>待評分</span>}
            </div>
            {canManage && <button type="button" className={styles.smallButton} onClick={() => setEditing(task)} aria-label={`${task.review ? '調整評分' : '評分'}：${task.todo.title}`}>{task.review ? '調整評分' : '評分'}</button>}
          </li>
        ))}
      </ul>}
    </section>}

    {editing && data && <ReviewDialog task={editing} members={data.members} week={week.start} send={send} onClose={() => setEditing(null)}
      onSaved={() => { setEditing(null); setMessage('貢獻點數已儲存'); setRevision(value => value + 1) }} />}
  </div>
}

function ReviewDialog({ task, members, week, send, onClose, onSaved }) {
  const previous = task.review?.allocations || []
  const selectable = members.filter(member => member.selectable || previous.some(item => item.user_id === member.id))
  const assignee = selectable.find(member => member.id === task.todo.assignee?.id && task.todo.assignee.type === 'user')
  const [rows, setRows] = useState(() => previous.length ? previous.map(item => ({ ...item, key: item.user_id })) : [{ user_id: assignee?.id || '', points: '', key: 0 }])
  const [nextKey, setNextKey] = useState(-1)
  const [reason, setReason] = useState(task.review?.reason || '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const total = sumPoints(rows)

  function changeRow(key, field, value) {
    setRows(current => current.map(row => row.key === key ? { ...row, [field]: value } : row))
  }

  async function save(event) {
    event.preventDefault()
    if (!reason.trim() || total < 1 || total > MAX_POINTS) {
      setError('請填寫評分理由，並讓這項任務的總點數介於 1–10 點。')
      return
    }
    setError('')
    setBusy(true)
    try {
      await send(`/api/admin/todos/${task.todo.id}/contribution`, 'PUT', {
        week_start: week,
        reason: reason.trim(),
        allocations: rows.map(row => ({ user_id: Number(row.user_id), points: Number(row.points) })),
      })
      onSaved()
    } catch (error) { setError(error.message) }
    finally { setBusy(false) }
  }

  return <div className={styles.modalOverlay}>
    <form className={`${styles.modal} ${styles.employeeModal}`} role="dialog" aria-modal="true" aria-labelledby="contribution-review-title" onSubmit={save}>
      <button type="button" className={styles.modalClose} disabled={busy} onClick={onClose} aria-label="關閉"><X size={18} /></button>
      <h2 id="contribution-review-title">#{task.todo.id} {task.todo.title}</h2>
      <p className={styles.hint}>每項成果共 1–10 點。多人協作時，可在同一項任務內分配。</p>
      <div className={styles.form}>
        {rows.map((row, index) => <div className={page.contributionInputRow} key={row.key}>
          <div className={styles.fieldGroup}><label className={styles.label} htmlFor={`contribution-person-${row.key}`}>貢獻者 {index + 1}</label>
            <select id={`contribution-person-${row.key}`} className={styles.input} value={row.user_id} required disabled={busy} onChange={event => changeRow(row.key, 'user_id', Number(event.target.value) || '')}>
              <option value="">選擇成員</option>
              {selectable.map(member => <option key={member.id} value={member.id} disabled={rows.some(other => other.key !== row.key && other.user_id === member.id)}>{member.name}</option>)}
            </select>
          </div>
          <div className={styles.fieldGroup}><label className={styles.label} htmlFor={`contribution-points-${row.key}`}>點數</label>
            <select id={`contribution-points-${row.key}`} className={styles.input} value={row.points} required disabled={busy} onChange={event => changeRow(row.key, 'points', Number(event.target.value) || '')}>
              <option value="">—</option>{POINTS.map(points => <option key={points} value={points}>{points}</option>)}
            </select>
          </div>
          {rows.length > 1 && <button className={styles.smallButton} type="button" disabled={busy} aria-label={`移除貢獻者 ${index + 1}`} onClick={() => setRows(current => current.filter(item => item.key !== row.key))}><X size={14} /></button>}
        </div>)}
        <div className={page.contributionParts}>
          {rows.length < Math.min(MAX_POINTS, selectable.length) && <button type="button" className={styles.smallButton} disabled={busy} onClick={() => { setRows(current => [...current, { user_id: '', points: '', key: nextKey }]); setNextKey(key => key - 1) }}><Plus size={14} />加入貢獻者</button>}
          <strong>總計 {total} 點</strong>
        </div>
        <label className={styles.fieldGroup}><span className={styles.label}>評分理由</span>
          <textarea className={styles.textarea} rows={3} maxLength={500} value={reason} required disabled={busy} onChange={event => setReason(event.target.value)} placeholder="例如：完成驗收與上線，並補齊測試。" />
        </label>
        {error && <p className={styles.loginError} role="alert">{error}</p>}
      </div>
      <div className={styles.modalActions}>
        <button type="button" className={styles.btnSecondary} disabled={busy} onClick={onClose}>取消</button>
        <button className={styles.btnPrimary} disabled={busy}>{busy ? '儲存中…' : '儲存評分'}</button>
      </div>
    </form>
  </div>
}
