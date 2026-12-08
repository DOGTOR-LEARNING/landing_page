'use client'
import { useState } from 'react'
import { Check, GitMerge, Plus, Sparkles, Undo2, X } from 'lucide-react'
import styles from '../admin.module.css'
import page from './todos.module.css'
import Avatar from './Avatar'
import { stepOwners, stepProgress } from './steps.mjs'

// The steps of one to-do in its dialog: tick one off to hand the to-do to the next
// person, add one with its owner, and fold other to-dos in (each becomes a step).
export function StepsPanel({ todo, todos, people, colors, canManage, send, onChanged, onError }) {
  const [title, setTitle] = useState('')
  const [owner, setOwner] = useState('')
  const [busy, setBusy] = useState(false)
  const [query, setQuery] = useState('')
  const steps = todo.steps || []
  const current = steps.find(s => s.status !== 'done')

  async function run(request, text) {
    setBusy(true)
    try { onChanged((await request()).data, text) } catch (err) { onError(err.message) } finally { setBusy(false) }
  }
  const add = () => {
    if (!title.trim()) return
    run(() => send(`/api/admin/todos/${todo.id}/steps`, 'POST', { title: title.trim(), assignee_user_id: owner ? Number(owner) : null }), '已加步驟')
      .then(() => { setTitle(''); setOwner('') })
  }
  const patch = (step, fields, text) => run(() => send(`/api/admin/todos/steps/${step.id}`, 'PATCH', fields), text)
  const remove = step => run(() => send(`/api/admin/todos/steps/${step.id}`, 'DELETE'), '已刪除步驟')
  const merge = other => run(() => send(`/api/admin/todos/${todo.id}/merge`, 'POST', { source_ids: [other.id] }), `已把 #${other.id} 併進來`)
  const unmerge = () => run(() => send(`/api/admin/todos/${todo.id}/unmerge`, 'POST', {}), '已拆回獨立待辦')

  if (todo.merged_into_id) return <div className={page.stepsBox}>
    <p className={page.mergedNote}><GitMerge size={14} />這個待辦已併入 #{todo.merged_into_id}，後續在那邊用步驟追蹤。
      {canManage && <button type="button" className={page.linkButton} disabled={busy} onClick={unmerge}><Undo2 size={12} />拆回來</button>}</p>
  </div>

  const words = query.trim().toLowerCase()
  const candidates = words ? todos.filter(t => t.id !== todo.id && t.status !== 'cancelled' && !t.merged_into_id
    && (`#${t.id} ${t.title}`.toLowerCase().includes(words))).slice(0, 6) : []

  return <div className={page.stepsBox}>
    <h3>步驟與交棒{steps.length > 0 && <span>{stepProgress(steps)}</span>}</h3>
    {steps.length === 0 && <p className={styles.hint}>多人經手的事拆成步驟：每步有自己的負責人，打勾完成就自動交給下一步的人並通知他。</p>}
    {steps.length > 0 && <ol className={page.stepList}>{steps.map(step => <li key={step.id} className={`${step.status === 'done' ? page.stepDone : ''} ${current?.id === step.id ? page.stepCurrent : ''}`}>
      <button type="button" className={page.stepCheck} disabled={!canManage || busy} aria-pressed={step.status === 'done'}
        aria-label={step.status === 'done' ? `把「${step.title}」改回未完成` : `完成「${step.title}」`}
        onClick={() => patch(step, { status: step.status === 'done' ? 'todo' : 'done' }, step.status === 'done' ? '步驟改回未完成' : '步驟完成，已交給下一位')}>
        {step.status === 'done' && <Check size={12} />}
      </button>
      <span className={page.stepTitle}>{step.title}{current?.id === step.id && <em>輪到這步</em>}{step.source_todo_id && <small>來自 #{step.source_todo_id}</small>}</span>
      {canManage ? <select className={page.stepOwner} value={step.assignee?.id || ''} disabled={busy} aria-label={`「${step.title}」的負責人`}
        onChange={e => patch(step, { assignee_user_id: e.target.value ? Number(e.target.value) : null }, '已更換步驟負責人')}>
        <option value="">未指派</option>
        {people.people.map(p => <option key={p.id} value={p.id}>{p.display_name}</option>)}
      </select> : <span className={page.stepOwnerText}>{step.assignee?.name || '未指派'}</span>}
      {step.assignee && <Avatar assignee={step.assignee} colors={colors} size={22} />}
      {canManage && <button type="button" className={page.stepRemove} disabled={busy} aria-label={`刪除步驟「${step.title}」`} onClick={() => remove(step)}><X size={13} /></button>}
    </li>)}</ol>}
    {canManage && <div className={page.stepAdd}>
      <input className={styles.input} value={title} maxLength={200} placeholder={steps.length ? '下一步要做什麼' : '第一步要做什麼'} disabled={busy}
        onChange={e => setTitle(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} aria-label="新步驟名稱" />
      <select className={styles.input} value={owner} onChange={e => setOwner(e.target.value)} disabled={busy} aria-label="新步驟負責人">
        <option value="">負責人</option>
        {people.people.map(p => <option key={p.id} value={p.id}>{p.display_name}</option>)}
      </select>
      <button type="button" className={styles.btnSecondary} disabled={busy || !title.trim()} onClick={add}><Plus size={14} />加步驟</button>
    </div>}
    {canManage && <div className={page.mergeBox}>
      <label className={styles.label} htmlFor="merge-search"><GitMerge size={13} />把其他待辦併進來</label>
      <input id="merge-search" className={styles.input} value={query} placeholder="搜尋標題或 #編號：重複的、或同一件事的其他步驟" disabled={busy}
        onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') e.preventDefault() }} />
      {candidates.length > 0 && <ul className={page.mergeList}>{candidates.map(t => <li key={t.id}>
        <span><span className={page.id}>#{t.id}</span> {t.title}<small>{t.assignee?.name || '未指派'}</small></span>
        <button type="button" className={styles.smallButton} disabled={busy} onClick={() => { setQuery(''); merge(t) }}>併進來</button>
      </li>)}</ul>}
    </div>}
  </div>
}

// Who else has a hand in a to-do, as small overlapping avatars, and how far its steps are.
export function StepAvatars({ todo, colors, size = 20 }) {
  const steps = todo.steps || []
  if (!steps.length) return null
  const others = stepOwners(steps).filter(p => !(todo.assignee?.type === 'user' && p.id === todo.assignee.id))
  return <span className={page.stepBadge} title={steps.map((s, i) => `${i + 1}. ${s.status === 'done' ? '✓ ' : ''}${s.title}（${s.assignee?.name || '未指派'}）`).join('\n')}>
    {others.length > 0 && <span className={page.avatarStack}>{others.map(p => <Avatar key={p.id} assignee={p} colors={colors} size={size} />)}</span>}
    步驟 {stepProgress(steps)}
  </span>
}

// The AI's "these belong together" pairs, each merged or dismissed with one click.
export function MergeSuggestions({ suggestions, todos, canManage, onMerge, onDismiss }) {
  const byId = new Map(todos.map(t => [t.id, t]))
  const rows = suggestions.filter(s => byId.has(s.target_id) && byId.has(s.source_id))
  if (!rows.length || !canManage) return null
  return <section className={page.suggestions} aria-label="AI 建議合併">
    <h3><Sparkles size={14} />AI 覺得這些是同一件事，可以合成一個待辦分步驟</h3>
    <ul>{rows.map(s => {
      const target = byId.get(s.target_id), source = byId.get(s.source_id)
      return <li key={s.id}>
        <span><b>#{target.id} {target.title}</b><small>（{target.assignee?.name || '未指派'}）</small> ← <b>#{source.id} {source.title}</b><small>（{source.assignee?.name || '未指派'}）</small>
          {s.reason && <em>{s.reason}</em>}</span>
        <button type="button" className={styles.smallButton} onClick={() => onMerge(s)}><GitMerge size={13} />合併</button>
        <button type="button" className={page.linkButton} onClick={() => onDismiss(s)}>不用</button>
      </li>
    })}</ul>
  </section>
}
