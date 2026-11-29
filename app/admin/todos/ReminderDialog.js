'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { adminFetch } from '../AdminWorkspace'
import styles from '../admin.module.css'
import page from './todos.module.css'

export const DAYS = [['daily', '每天'], ['weekdays', '平日（週一到週五）'], ['monday', '每週一']]

async function api(url, options) {
  const response = await adminFetch(url, options)
  const data = await response.json().catch(() => ({}))
  if (!response.ok || data.success === false) throw new Error(data.message || data.detail || '操作失敗，請稍後再試')
  return data
}

function PrefFields({ id, pref, onChange, disabled }) {
  return <div className={page.reminderRow}>
    <label className={page.check}><input type="checkbox" checked={pref.enabled} disabled={disabled} onChange={e => onChange({ ...pref, enabled: e.target.checked })} />開啟</label>
    <select aria-label="頻率" className={styles.input} value={pref.days} disabled={disabled || !pref.enabled} onChange={e => onChange({ ...pref, days: e.target.value })}>
      {DAYS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
    </select>
    <input id={id} aria-label="時間" type="time" step={900} className={styles.input} value={pref.time} disabled={disabled || !pref.enabled}
      onChange={e => onChange({ ...pref, time: e.target.value.slice(0, 5) })} required />
  </div>
}

export default function ReminderDialog({ canManage, onClose }) {
  const [state, setState] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [note, setNote] = useState('')
  useEffect(() => { api('/api/admin/todos/reminders').then(d => setState(d.data)).catch(e => setError(e.message)) }, [])

  async function save(e) {
    e.preventDefault(); setBusy(true); setError(''); setNote('')
    try {
      const body = { mine: state.mine, ...(canManage ? { chat: state.chat } : {}) }
      setState((await api('/api/admin/todos/reminders', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).data)
      setNote('提醒設定已儲存')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="reminder-title"><form className={`${styles.modal} ${styles.employeeModal}`} onSubmit={save}>
    <button type="button" className={styles.modalClose} onClick={onClose} aria-label="關閉"><X size={18} /></button>
    <h2 id="reminder-title">待辦提醒</h2>
    {!state ? <p className={styles.hint}>{error || '讀取中…'}</p> : <>
      <h3 className={page.subhead}>我的提醒</h3>
      <p className={styles.hint}>到時間會用鈴鐺和推播通知你手上還沒完成的待辦（逾期、本週到期、點數合計和最急的 3 件），點了直接打開你的本週待辦。手上沒有未完成待辦的那天不會通知。推播要先在<Link href="/admin/settings">設定</Link>開啟這台裝置的通知。</p>
      <PrefFields id="reminder-mine" pref={state.mine} onChange={mine => setState({ ...state, mine })} />

      <h3 className={page.subhead}>團隊 Google Chat 摘要</h3>
      <p className={styles.hint}>Superb Bot 會在 Dogtor 空間發一則每個人未完成待辦的摘要，附上看板連結。它跟每小時整理一起發，所以會在設定時間前 10 分鐘左右送出（例如 9:00 → 8:50）。{!canManage && '需要待辦管理權限才能修改。'}</p>
      <PrefFields id="reminder-chat" pref={state.chat} disabled={!canManage} onChange={chat => setState({ ...state, chat })} />
    </>}
    {note && <p role="status" className={page.ok}>{note}</p>}
    {error && state && <p role="alert" className={styles.loginError}>{error}</p>}
    <div className={styles.modalActions}><button type="button" className={styles.btnSecondary} onClick={onClose}>關閉</button>{state && <button className={styles.btnPrimary} disabled={busy}>{busy ? '儲存中…' : '儲存'}</button>}</div>
  </form></div>
}
