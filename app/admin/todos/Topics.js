'use client'
import { useCallback, useEffect, useId, useState } from 'react'
import { ArrowUpRight, Check, MessageCircleQuestion, Plus, X } from 'lucide-react'
import styles from '../admin.module.css'
import wb from './whiteboard.module.css'
import Avatar from './Avatar'
import { tilt } from './whiteboard.mjs'

const NOTE_COLORS = ['#fff3b0', '#ffe0c2', '#dff3d8', '#dcecff', '#f6dcf0']
const day = iso => iso ? new Date(iso).toLocaleDateString('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric' }) : ''

// Things someone wants the team to talk about that are not on the schedule yet: sticky notes
// under the three areas, each with who wrote it, a topic and a few lines. Anyone can add one;
// the writer or a manager edits it, closes it once discussed, or turns it into a to-do.
export default function Topics({ api, send, me, canManage, colors, onSchedule, onMessage, base = '/api/admin/todos' }) {
  const titleId = useId()
  const [topics, setTopics] = useState(null)
  const [adding, setAdding] = useState(false)
  const [open, setOpen] = useState(null)

  const load = useCallback(() => api(`${base}/topics`).then(d => setTopics(d.data)).catch(e => onMessage(e.message)), [api, base, onMessage])
  useEffect(() => { load(); const timer = setInterval(load, 30000); return () => clearInterval(timer) }, [load])

  async function add(fields) {
    try {
      const fresh = (await send(`${base}/topics`, 'POST', fields)).data
      setTopics(list => [...(list || []), fresh])
      setAdding(false)
    } catch (err) { onMessage(err.message) }
  }
  async function save(id, fields, text) {
    try {
      const fresh = (await send(`${base}/topics/${id}`, 'PATCH', fields)).data
      setTopics(list => fresh.closed ? list.filter(t => t.id !== id) : list.map(t => t.id === id ? fresh : t))
      if (text) onMessage(text)
      return fresh
    } catch (err) { onMessage(err.message); return null }
  }

  const canEdit = t => canManage || t.creator?.id === me.id
  const current = topics?.find(t => t.id === open)

  return <section className={wb.topics} aria-labelledby={titleId}>
    <header className={wb.topicsHead}>
      <h2 id={titleId}><MessageCircleQuestion size={18} aria-hidden="true" />想討論的事</h2>
      <span className={wb.soft}>臨時想到、還沒排進主線的事，先貼在這裡</span>
      {!adding && <button type="button" className={wb.topicAdd} onClick={() => setAdding(true)}><Plus size={15} />新增主題</button>}
    </header>
    <div className={wb.topicGrid}>
      {topics?.map((t, i) => <button key={t.id} type="button" className={wb.topic} onClick={() => setOpen(t.id)}
        style={{ background: NOTE_COLORS[t.id % NOTE_COLORS.length], transform: `rotate(${tilt(t.id + i) * 0.6}deg)` }}>
        <span className={wb.topicTitle}>{t.title}</span>
        {t.body && <span className={wb.topicBody}>{t.body}</span>}
        <span className={wb.topicFoot}>
          <Avatar assignee={t.creator} colors={colors} size={20} />
          <span>{t.creator?.name || '未知'}</span>
          <span className={wb.topicDate}>{day(t.created_at)}</span>
        </span>
      </button>)}
      {adding && <TopicForm onCancel={() => setAdding(false)} onSubmit={add} submitLabel="貼上" />}
      {topics && !topics.length && !adding && <p className={wb.soft}>目前沒有待討論的主題。</p>}
      {!topics && <p className={wb.soft}>正在載入…</p>}
    </div>

    {current && <aside className={wb.drawer} aria-label="討論主題">
      <button type="button" className={styles.modalClose} onClick={() => setOpen(null)} aria-label="關閉"><X size={18} /></button>
      <p className={wb.drawerArea}>想討論的事 · {current.creator?.name || '未知'} 建立於 {day(current.created_at)}</p>
      {canEdit(current)
        ? <TopicForm key={current.id} topic={current} onSubmit={fields => save(current.id, fields, '主題已更新')} submitLabel="儲存" />
        : <><h2 className={wb.drawerTitle}>{current.title}</h2>{current.body && <p className={wb.topicFull}>{current.body}</p>}</>}
      {canEdit(current) && <div className={wb.drawerActions}>
        {canManage && <button type="button" className={styles.btnSecondary} onClick={() => { setOpen(null); onSchedule(current) }}><ArrowUpRight size={15} />排進主線</button>}
        <button type="button" className={styles.btnSecondary} onClick={async () => {
          if (await save(current.id, { closed: true }, `「${current.title}」已移出討論區`)) setOpen(null)
        }}><Check size={15} />討論完了</button>
      </div>}
    </aside>}
  </section>
}

function TopicForm({ topic, onSubmit, onCancel, submitLabel }) {
  const [title, setTitle] = useState(topic?.title || '')
  const [body, setBody] = useState(topic?.body || '')
  const [busy, setBusy] = useState(false)
  const dirty = !topic || title !== topic.title || body !== topic.body
  return <form className={topic ? wb.drawerForm : `${wb.topic} ${wb.topicEditing}`} onSubmit={async e => {
    e.preventDefault()
    if (!title.trim() || busy) return
    setBusy(true)
    await onSubmit({ title: title.trim(), body })
    setBusy(false)
  }}>
    <input className={`${styles.input} ${topic ? wb.drawerName : ''}`} value={title} maxLength={100} required autoFocus={!topic}
      placeholder="主題" aria-label="主題" onChange={e => setTitle(e.target.value)} onKeyDown={e => e.key === 'Escape' && onCancel?.()} />
    <textarea className={styles.textarea} rows={topic ? 8 : 3} maxLength={2000} value={body} placeholder="想討論什麼？寫幾句背景或問題。"
      aria-label="內容" onChange={e => setBody(e.target.value)} />
    <div className={wb.drawerRow}>
      {dirty && <button className={styles.btnPrimary} disabled={busy}>{submitLabel}</button>}
      {onCancel && <button type="button" className={styles.btnSecondary} onClick={onCancel}>取消</button>}
    </div>
  </form>
}
