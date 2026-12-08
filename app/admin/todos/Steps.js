'use client'
import { useState } from 'react'
import { Check, GitMerge, Plus, Undo2, X } from 'lucide-react'
import styles from '../admin.module.css'
import page from './todos.module.css'
import Avatar from './Avatar'
import { currentStep, partsPoints, stepOwners, stepProgress } from './steps.mjs'

const POINTS = Array.from({ length: 10 }, (_, i) => i + 1)
const MODE = { together: '一起做', relay: '接力' }
const MODE_HINT = {
  together: '大家同時做自己那格，每人完成自己的就打勾，全部打勾待辦就完成。',
  relay: '照順序做：前一格打勾後，系統會把待辦交給下一格的人並通知他。',
}

// One to-do, several owners: each part has its owner, their own estimate and done state.
// Points are given per owner, from their own parts.
export function StepsPanel({ todo, people, colors, canManage, send, onChanged, onError }) {
  const [title, setTitle] = useState('')
  const [owner, setOwner] = useState('')
  const [points, setPoints] = useState('')
  const [busy, setBusy] = useState(false)
  const steps = todo.steps || []
  const mode = todo.steps_mode === 'relay' ? 'relay' : 'together'
  const current = mode === 'relay' ? currentStep(steps) : null
  const total = partsPoints(steps)

  async function run(request, text) {
    setBusy(true)
    try { onChanged((await request()).data, text); return true } catch (err) { onError(err.message); return false } finally { setBusy(false) }
  }
  const add = async () => {
    if (!title.trim()) return
    const ok = await run(() => send(`/api/admin/todos/${todo.id}/steps`, 'POST', {
      title: title.trim(), assignee_user_id: owner ? Number(owner) : null, estimate_points: points ? Number(points) : null,
    }), '已加一格')
    if (ok) { setTitle(''); setOwner(''); setPoints('') }
  }
  const patch = (step, fields, text) => run(() => send(`/api/admin/todos/steps/${step.id}`, 'PATCH', fields), text)
  const remove = step => run(() => send(`/api/admin/todos/steps/${step.id}`, 'DELETE'), '已刪除這格')
  const setMode = next => run(() => send(`/api/admin/todos/${todo.id}/steps-mode`, 'POST', { mode: next }), `已改成${MODE[next]}`)
  const unmerge = () => run(() => send(`/api/admin/todos/${todo.id}/unmerge`, 'POST', {}), '已拆回獨立待辦')
  const takeOut = step => run(() => send(`/api/admin/todos/steps/${step.id}/take-out`, 'POST', {}), `已把 #${step.source_todo_id} 拆回獨立待辦`)

  if (todo.merged_into_id) return <div className={page.stepsBox}>
    <p className={page.mergedNote}><GitMerge size={14} />這個待辦已併入 #{todo.merged_into_id}。
      {canManage && <button type="button" className={page.linkButton} disabled={busy} onClick={unmerge}><Undo2 size={12} />拆回來</button>}</p>
  </div>

  return <div className={page.stepsBox}>
    <div className={page.stepsHead}>
      <h3>負責人與分工{steps.length > 0 && <span>{stepProgress(steps)} 完成{total ? ` · 共 ${total} 小時` : ''}</span>}</h3>
      {steps.length > 0 && <div className={page.modeSwitch} role="group" aria-label="分工方式">
        {Object.entries(MODE).map(([key, text]) => <button key={key} type="button" aria-pressed={mode === key}
          className={mode === key ? page.modeOn : ''} disabled={!canManage || busy || mode === key} onClick={() => setMode(key)}>{text}</button>)}
      </div>}
    </div>
    <p className={styles.hint}>{steps.length ? MODE_HINT[mode] : '多人一起做的事，為每個人加一格：寫他負責的部分和他自己的估點，評分時每人拿自己那格的點數。'}</p>
    {steps.length > 0 && <ol className={page.stepList}>{steps.map(step => <li key={step.id} className={`${step.status === 'done' ? page.stepDone : ''} ${current?.id === step.id ? page.stepCurrent : ''}`}>
      <button type="button" className={page.stepCheck} disabled={!canManage || busy} aria-pressed={step.status === 'done'}
        aria-label={step.status === 'done' ? `把「${step.title}」改回未完成` : `完成「${step.title}」`}
        onClick={() => patch(step, { status: step.status === 'done' ? 'todo' : 'done' }, step.status === 'done' ? '這格改回未完成' : mode === 'relay' ? '這格完成，已交給下一位' : '這格完成')}>
        {step.status === 'done' && <Check size={12} />}
      </button>
      {step.assignee ? <Avatar assignee={step.assignee} colors={colors} size={24} /> : <span className={page.stepNobody} aria-hidden="true" />}
      <span className={page.stepTitle}>{step.title}{current?.id === step.id && <em>輪到這格</em>}{step.source_todo_id && <small>原 #{step.source_todo_id}</small>}</span>
      {canManage ? <>
        <select className={page.stepOwner} value={step.assignee?.id || ''} disabled={busy} aria-label={`「${step.title}」的負責人`}
          onChange={e => patch(step, { assignee_user_id: e.target.value ? Number(e.target.value) : null }, '已更換負責人')}>
          <option value="">未指派</option>
          {people.people.map(p => <option key={p.id} value={p.id}>{p.display_name}</option>)}
        </select>
        <select className={page.stepPoints} value={step.estimate_points || ''} disabled={busy} aria-label={`「${step.title}」的估點`}
          onChange={e => patch(step, { estimate_points: e.target.value ? Number(e.target.value) : null }, '已更新估點')}>
          <option value="">估點</option>
          {POINTS.map(n => <option key={n} value={n}>{n} 小時</option>)}
        </select>
      </> : <span className={page.stepOwnerText}>{step.assignee?.name || '未指派'}{step.estimate_points ? ` · ${step.estimate_points} 小時` : ''}</span>}
      {canManage && step.source_todo_id && <button type="button" className={page.linkButton} disabled={busy} title="把這格拆回原本的獨立待辦，AI 之後不會再把它們整理在一起" onClick={() => takeOut(step)}><Undo2 size={12} />拆出</button>}
      {canManage && !step.source_todo_id && <button type="button" className={page.stepRemove} disabled={busy} aria-label={`刪除「${step.title}」這格`} onClick={() => remove(step)}><X size={13} /></button>}
    </li>)}</ol>}
    {canManage && <div className={page.stepAdd}>
      <input className={styles.input} value={title} maxLength={200} placeholder="這個人負責的部分" disabled={busy}
        onChange={e => setTitle(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add() } }} aria-label="負責的部分" />
      <select className={styles.input} value={owner} onChange={e => setOwner(e.target.value)} disabled={busy} aria-label="負責人">
        <option value="">負責人</option>
        {people.people.map(p => <option key={p.id} value={p.id}>{p.display_name}</option>)}
      </select>
      <select className={styles.input} value={points} onChange={e => setPoints(e.target.value)} disabled={busy} aria-label="估點">
        <option value="">估點</option>
        {POINTS.map(n => <option key={n} value={n}>{n} 小時</option>)}
      </select>
      <button type="button" className={styles.btnSecondary} disabled={busy || !title.trim()} onClick={add}><Plus size={14} />加一格</button>
    </div>}
  </div>
}

// Everyone who owns a to-do, side by side: its parts' owners, else its assignee.
export function Owners({ todo, colors, size = 26, names = true }) {
  const steps = todo.steps || []
  const owners = stepOwners(steps)
  if (!owners.length) return null
  const relay = todo.steps_mode === 'relay'
  const turn = relay ? currentStep(steps)?.assignee?.id : null
  return <span className={page.owners} title={steps.map((s, i) => `${i + 1}. ${s.status === 'done' ? '✓ ' : ''}${s.title}（${s.assignee?.name || '未指派'}${s.estimate_points ? `，${s.estimate_points} 小時` : ''}）`).join('\n')}>
    <span className={page.avatarStack}>{owners.map(p => <span key={p.id} className={turn === p.id ? page.ownerTurn : ''}><Avatar assignee={p} colors={colors} size={size} /></span>)}</span>
    {names && <span className={page.ownerNames}>{owners.map(p => p.name).join('、')}</span>}
    <span className={page.stepBadge}>{relay ? '接力' : '分工'} {stepProgress(steps)}</span>
  </span>
}
