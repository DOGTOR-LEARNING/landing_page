'use client'
import { useEffect, useState } from 'react'
import { Plus, Search, Users, X, Pencil, RefreshCw } from 'lucide-react'
import { adminFetch, isAdvertiserOnly, useAdmin } from '../../AdminWorkspace'
import styles from '../../admin.module.css'

const PERMISSION_GROUPS = [
  { title: '進入後台', view: 'admin.access' },
  { title: '推播通知', view: 'push.view', manage: 'push.manage' },
  { title: '獎勵發放（體力恢復劑／Pro）', view: 'grants.view', manage: 'grants.manage' },
  { title: 'App 公告', view: 'announcements.view', manage: 'announcements.manage' },
  { title: '財務報帳', view: 'finance.view', manage: 'finance.manage' },
  { title: 'AI Team 聊天室（檢視／發言）', view: 'chat.view', manage: 'chat.post' },
  { title: '聊天室管理（建立、成員）', view: 'chat.manage' },
  { title: 'AI 角色與用量', view: 'agents.view', manage: 'agents.manage' },
  { title: '待辦（檢視／新增修改）', view: 'todos.view', manage: 'todos.manage' },
  { title: 'AI 知識庫（檢視／編輯）', view: 'knowledge.view', manage: 'knowledge.manage' },
  { title: '寵物窩管理（目錄、圖片、客服補發）', view: 'nest.manage' },
  { title: '自家廣告（獎勵影片、關卡 banner；管理含審核）', view: 'ads.view', manage: 'ads.manage' },
  { title: '廣告商（只能送審、查看自己的廣告）', view: 'ads.submit' },
  { title: '員工管理', view: 'users.view', manage: 'users.manage' },
]
const KNOWN = new Set(PERMISSION_GROUPS.flatMap(g => [g.view, g.manage].filter(Boolean)))
// The view permissions an action needs: its group's view box, and x.view for x.manage when
// that permission exists (寵物窩 has only nest.manage; 聊天室管理 chat.manage needs chat.view).
function viewsNeeded(code) {
  const views = PERMISSION_GROUPS.filter(g => g.manage === code).map(g => g.view)
  const view = code.endsWith('.manage') && code.replace('.manage', '.view')
  if (view && KNOWN.has(view)) views.push(view)
  return views
}
const ROLE_NAMES = { super_admin: '超級管理員', admin: '管理員', staff: '團隊成員', onigiri: '飯糰成員' }
// Roles only a super admin may give or take away.
const SUPER_ONLY_ROLES = ['super_admin', 'onigiri']
const initial = { email: '', display_name: '', password: '', role: 'staff', status: 'active', permissions: ['admin.access'], onigiri_member: false, job_title: '', bio: '' }

export default function UsersPage() {
  const { user } = useAdmin()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const canManage = user?.permissions.includes('users.manage')
  async function load() {
    setLoading(true)
    try {
      const response = await adminFetch('/api/admin/users')
      const data = await response.json()
      if (!response.ok || !data.success) { setMessage(data.message || '載入失敗'); return }
      setUsers(data.data)
    } catch { setMessage('無法連線，請稍後再試') }
    finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])
  function permission(code, checked) {
    setForm(current => {
      const values = new Set(current.permissions)
      if (checked) { values.add(code); for (const view of viewsNeeded(code)) values.add(view) }
      else { values.delete(code); for (const other of [...values]) if (viewsNeeded(other).includes(code)) values.delete(other) }
      return { ...current, permissions: [...values] }
    })
  }
  async function save(event) {
    event.preventDefault(); setBusy(true); setFormError('')
    try {
      const original = form.id ? users.find(item => item.id === form.id) : null
      // The introduction has its own endpoint, which does not sign the
      // employee out; the account settings below do.
      if (original && ((form.job_title || '') !== (original.job_title || '') || (form.bio || '') !== (original.bio || ''))) {
        const profile = await adminFetch(`/api/admin/users/${form.id}/profile`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ job_title: form.job_title || '', bio: form.bio || '' }),
        })
        const profileData = await profile.json()
        if (!profile.ok || !profileData.success) { setFormError(profileData.message || '介紹儲存失敗'); return }
      }
      const accountChanged = !original || form.password || ['display_name', 'role', 'status', 'onigiri_member'].some(key => form[key] !== original[key])
        || [...form.permissions].sort().join() !== [...original.permissions].sort().join()
      if (!accountChanged) { setMessage('介紹已更新'); setForm(null); await load(); return }
      const response = await adminFetch(form.id ? `/api/admin/users/${form.id}` : '/api/admin/users', {
        method: form.id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, display_name: form.display_name, role: form.role, status: form.status, permissions: form.permissions, password: form.password || undefined,
          onigiri_member: form.role === 'onigiri' || !!form.onigiri_member,
          ...(!form.id && { job_title: form.job_title, bio: form.bio }),
        }),
      })
      const data = await response.json()
      if (!response.ok || !data.success) { setFormError(data.message || '儲存失敗'); return }
      setMessage(data.message); setForm(null)
      if (form.id === user.id) { window.dispatchEvent(new Event('admin-session-expired')); return }
      await load()
    } catch { setFormError('無法連線，請稍後再試') }
    finally { setBusy(false) }
  }
  const filtered = users.filter(item => `${item.email} ${item.display_name}`.toLowerCase().includes(search.toLowerCase()))
  const advertiser = isAdvertiserOnly(form)
  return <>
    <section className={styles.tableCard}>
      <div className={styles.tableToolbar}><div><h2>團隊夥伴 <span className={styles.countBadge}>{users.length}</span></h2><p>管理員工帳號、登入狀態與功能權限。</p></div>{canManage && <button className={styles.btnPrimary} onClick={() => { setForm({ ...initial }); setFormError('') }}><Plus size={17} />新增員工</button>}</div>
      <div className={styles.searchRow}><div className={styles.searchField}><Search size={18} /><input aria-label="搜尋員工" placeholder="搜尋姓名或 Email…" value={search} onChange={e => setSearch(e.target.value)} /></div><button className={styles.btnSecondary} onClick={load} disabled={loading}><RefreshCw size={16} />重新整理</button></div>
      {message && <p role="status" className={styles.inlineMessage}>{message}</p>}
      <div className={styles.tableScroll}><table className={styles.dataTable}><thead><tr><th>員工</th><th>角色</th><th>狀態</th><th>最後登入</th>{canManage && <th>管理</th>}</tr></thead><tbody>{filtered.map(item => <tr key={item.id}><td><div className={styles.employeeCell}><span className={styles.avatar}>{item.display_name.slice(0, 1)}</span><div><strong>{item.display_name}{item.id === user?.id && '（你）'}</strong><span>{item.email}</span></div></div></td><td>{ROLE_NAMES[item.role]}{item.onigiri_member && item.role !== 'onigiri' && <span className={styles.projectTag}>飯糰</span>}</td><td><span className={`${styles.statusBadge} ${item.status === 'disabled' ? styles.statusDisabled : ''}`}>{({ active: '啟用中', disabled: '已停用', invited: '待啟用' })[item.status]}</span></td><td>{item.last_login_at ? new Date(item.last_login_at.endsWith('Z') ? item.last_login_at : `${item.last_login_at}Z`).toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }) : '尚未登入'}</td>{canManage && <td><button className={styles.smallButton} onClick={() => { setForm({ ...item, password: '' }); setFormError('') }}><Pencil size={14} />編輯</button></td>}</tr>)}</tbody></table></div>
      {loading && <p className={styles.emptyState} role="status">正在載入團隊資料…</p>}
      {!loading && !filtered.length && <div className={styles.emptyState}><Users size={28} /><p>沒有符合的員工資料</p></div>}
    </section>
    {form && <div className={styles.modalOverlay}><section className={`${styles.modal} ${styles.employeeModal}`} role="dialog" aria-modal="true" aria-labelledby="employee-title"><button className={styles.modalClose} disabled={busy} onClick={() => setForm(null)} aria-label="關閉"><X size={20} /></button><h2 id="employee-title">{form.id ? '編輯員工' : '新增團隊夥伴'}</h2><p className={styles.hint}>每位夥伴使用自己的 Email 與密碼登入。</p><form onSubmit={save} className={styles.form}>
      <div className={styles.fieldGroup}><label htmlFor="employee-name" className={styles.label}>姓名</label><input id="employee-name" required maxLength={100} className={styles.input} value={form.display_name} onChange={e => setForm({ ...form, display_name: e.target.value })} /></div>
      <div className={styles.fieldGroup}><label htmlFor="employee-email" className={styles.label}>Email</label><input id="employee-email" required type="email" autoComplete="off" disabled={!!form.id} className={styles.input} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
      <div className={styles.fieldGroup}><label htmlFor="employee-password" className={styles.label}>{form.id ? '重設密碼（留空則保留）' : '登入密碼'}</label><input id="employee-password" required={!form.id} minLength={8} type="password" autoComplete="new-password" className={styles.input} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /><p className={styles.hint}>至少 8 個字元。請私下提供給員工，登入後可自行修改。</p></div>
      <div className={styles.formColumns}><div className={styles.fieldGroup}><label htmlFor="employee-role" className={styles.label}>角色</label><select id="employee-role" className={styles.input} value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>{Object.entries(ROLE_NAMES).filter(([code]) => !SUPER_ONLY_ROLES.includes(code) || user?.role === 'super_admin' || form.role === code).map(([code, name]) => <option key={code} value={code}>{name}</option>)}</select></div>{form.id && <div className={styles.fieldGroup}><label htmlFor="employee-status" className={styles.label}>帳號狀態</label><select id="employee-status" className={styles.input} value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option value="active">啟用</option><option value="disabled">停用</option></select></div>}</div>
      <div className={styles.fieldGroup}><label htmlFor="employee-job-title" className={styles.label}>{advertiser ? '公司名稱／職稱' : '職稱／公司名稱'}</label><input id="employee-job-title" maxLength={80} className={styles.input} value={form.job_title || ''} onChange={e => setForm({ ...form, job_title: e.target.value })} placeholder={advertiser ? '例如：某某補習班｜行銷專員' : '例如：產品設計師'} /></div>
      <div className={styles.fieldGroup}><label htmlFor="employee-bio" className={styles.label}>介紹</label><textarea id="employee-bio" rows={4} maxLength={1000} className={styles.textarea} value={form.bio || ''} onChange={e => setForm({ ...form, bio: e.target.value })} placeholder={advertiser ? '公司簡介、聯絡窗口、約定的投放範圍' : '簡介與負責事項'} /><p className={styles.hint}>{advertiser && '會提供給廣告審核人員參考。'}{form.id && '只改介紹時，對方仍可維持登入。'}{(form.bio || '').length}/1000</p></div>
      <div className={styles.fieldGroup}><span className={styles.label}>功能權限</span>{form.role === 'super_admin' ? <p className={styles.hint}>超級管理員擁有全部功能權限。</p> : form.role === 'onigiri' ? <p className={styles.hint}>飯糰成員只能進入「飯糰待辦」和自己的帳號設定，看不到 Dogtor 的其他功能。</p> : <table className={styles.permissionTable}><thead><tr><th>功能</th><th>檢視</th><th>操作</th></tr></thead><tbody>{PERMISSION_GROUPS.map(group => <tr key={group.view}><td>{group.title}</td>{[group.view, group.manage].map((code, i) => <td key={i}>{code ? <input aria-label={`${group.title}${i ? '操作' : '檢視'}`} type="checkbox" checked={form.permissions.includes(code)} disabled={user.role !== 'super_admin' && !user.permissions.includes(code)} onChange={e => permission(code, e.target.checked)} /> : '—'}</td>)}</tr>)}</tbody></table>}</div>
      <div className={styles.fieldGroup}><span className={styles.label}>其他專案</span>
        <label className={styles.projectCheck}><input type="checkbox" checked={form.role === 'onigiri' || !!form.onigiri_member} disabled={form.role === 'onigiri' || user.role !== 'super_admin'}
          onChange={e => setForm({ ...form, onigiri_member: e.target.checked })} /><span><strong>飯糰團隊成員</strong>可以進「飯糰待辦」、被指派飯糰的待辦。{form.role === 'onigiri' ? '飯糰成員角色一定是團隊成員。' : form.role === 'super_admin' ? '超級管理員沒勾也看得到飯糰待辦，但不會出現在負責人名單。' : ''}{user.role !== 'super_admin' && ' 只有超級管理員可以調整。'}</span></label>
      </div>
      {formError && <p role="alert" className={styles.loginError}>{formError}</p>}
      <div className={styles.modalActions}><button type="button" className={styles.btnSecondary} disabled={busy} onClick={() => setForm(null)}>取消</button><button className={styles.btnPrimary} disabled={busy}>{busy ? '儲存中…' : '儲存員工設定'}</button></div>
    </form></section></div>}
  </>
}
