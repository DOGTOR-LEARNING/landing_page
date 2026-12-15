'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { ExternalLink, FilePlus, FileText, Lock, RefreshCw, Trash2, Upload } from 'lucide-react'
import { adminFetch, useAdmin } from '../AdminWorkspace'
import styles from '../admin.module.css'
import page from './reports.module.css'

// The report's own script runs, but in an opaque origin: it cannot reach the
// admin session. The API sends the same sandbox as a CSP header.
const SANDBOX = 'allow-scripts allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox'
const dateTime = new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })
const formatDate = value => value ? dateTime.format(new Date(value)) : ''
const formatDataDate = value => value ? value.replaceAll('-', '/') : ''

function selectedFromUrl() {
  try { return new URL(window.location.href).searchParams.get('r') || '' } catch { return '' }
}

export default function ReportsPage() {
  const { user } = useAdmin()
  const canManage = user?.role === 'super_admin'
  const [reports, setReports] = useState(null)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState('')
  const [frameKey, setFrameKey] = useState(0)
  const [frameLoading, setFrameLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const fileInput = useRef(null)
  const replaceKey = useRef('')
  const pick = key => { replaceKey.current = key; fileInput.current?.click() }

  const load = useCallback(async (prefer) => {
    setError('')
    try {
      const response = await adminFetch('/api/admin/reports', { cache: 'no-store' })
      const data = await response.json()
      if (!data.success) throw new Error(data.message)
      setReports(data.data)
      const wanted = prefer || selectedFromUrl()
      setSelected(current => data.data.some(r => r.key === wanted) ? wanted
        : data.data.some(r => r.key === current) ? current : data.data[0]?.key || '')
    } catch (e) {
      setReports([])
      setError(e.message || '報表清單載入失敗')
    }
  }, [])

  useEffect(() => { load() }, [load])

  // Keep the open report in the address bar, so a colleague can be sent straight to it.
  useEffect(() => {
    if (!selected) return
    setFrameLoading(true)
    const url = new URL(window.location.href)
    url.searchParams.set('r', selected)
    window.history.replaceState(null, '', url)
  }, [selected])

  async function upload(file) {
    if (!file) return
    setBusy(true); setNotice('')
    const body = new FormData()
    body.append('file', file)
    // A new version replaces the open report and keeps its link.
    if (replaceKey.current) body.append('key', replaceKey.current)
    try {
      const response = await adminFetch('/api/admin/reports', { method: 'POST', body })
      const data = await response.json()
      if (!data.success) throw new Error(data.message)
      setNotice('已上傳，管理員現在都看得到新版。')
      await load(data.data.key)
      setFrameKey(k => k + 1)
    } catch (e) {
      setNotice(e.message || '上傳失敗')
    } finally {
      setBusy(false)
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  async function remove() {
    const report = reports.find(r => r.key === selected)
    if (!report || !window.confirm(`確定刪除「${report.title}」？刪除後無法復原，其他管理員也會看不到。`)) return
    setBusy(true); setNotice('')
    try {
      const response = await adminFetch(`/api/admin/reports/${selected}`, { method: 'DELETE' })
      const data = await response.json()
      if (!data.success) throw new Error(data.message)
      setSelected('')
      await load()
    } catch (e) {
      setNotice(e.message || '刪除失敗')
    } finally { setBusy(false) }
  }

  const current = reports?.find(r => r.key === selected)
  const src = selected ? `/api/admin/reports/${selected}` : ''

  return <div className={page.wrap}>
    <div className={page.notice} role="note"><Lock size={16} /><span><strong>機密資料・僅限管理員</strong>內含估值、薪資與股權條件，請勿截圖、轉傳或下載後分享到群組外。</span></div>

    {reports === null && <div className={page.placeholder} role="status">正在載入報表…</div>}
    {error && <div className={page.placeholder} role="alert">{error}<button className={styles.btnSecondary} onClick={() => load()}><RefreshCw size={15} />重試</button></div>}

    {reports?.length > 0 && <>
      {reports.length > 1 && <div className={page.tabs} role="tablist" aria-label="選擇報表">
        {reports.map(r => <button key={r.key} role="tab" aria-selected={r.key === selected} className={`${page.tab} ${r.key === selected ? page.tabActive : ''}`} onClick={() => setSelected(r.key)}>
          <FileText size={16} /><span>{r.title}</span>{r.dataDate && <small>{formatDataDate(r.dataDate)}</small>}
        </button>)}
      </div>}

      {current && <div className={page.toolbar}>
        <div className={page.meta}>
          <strong>{current.title}</strong>
          <span>{current.dataDate && <>資料截至 {formatDataDate(current.dataDate)}・</>}{formatDate(current.uploaded)} {current.uploadedBy ? `由 ${current.uploadedBy} ` : ''}上傳</span>
        </div>
        <div className={page.actions}>
          <button className={styles.btnSecondary} onClick={() => setFrameKey(k => k + 1)} title="重新載入報表"><RefreshCw size={15} /><span>重新整理</span></button>
          <a className={styles.btnSecondary} href={src} target="_blank" rel="noopener" title="在新分頁全螢幕閱讀"><ExternalLink size={15} /><span>新分頁開啟</span></a>
          {canManage && <>
            <button className={styles.btnSecondary} onClick={() => pick(selected)} disabled={busy} title="用新的 HTML 取代這份報表，連結不變"><Upload size={15} /><span>上傳新版</span></button>
            <button className={styles.btnSecondary} onClick={() => pick('')} disabled={busy} title="新增另一份報表"><FilePlus size={15} /><span>新增報表</span></button>
            <button className={`${styles.btnSecondary} ${page.danger}`} onClick={remove} disabled={busy} aria-label="刪除這份報表" title="刪除這份報表"><Trash2 size={15} /></button>
          </>}
        </div>
      </div>}
      {notice && <p className={page.status} role="status">{notice}</p>}

      {src && <div className={page.viewer}>
        {frameLoading && <div className={page.frameLoading} role="status">報表載入中…</div>}
        <iframe key={`${selected}-${frameKey}`} src={src} title={current?.title || '內部報表'} sandbox={SANDBOX} referrerPolicy="no-referrer" onLoad={() => setFrameLoading(false)} />
      </div>}
      <p className={page.tip}>報表右下角可「展開全部明細」與「回到頂端」；上方目錄會標出你正在看的段落。試算器裡改的數字只在你的畫面上，不會影響別人。</p>
    </>}

    {reports?.length === 0 && !error && <div className={page.empty}>
      <FileText size={34} />
      <h2>還沒有報表</h2>
      <p>{canManage ? '上傳 HTML 報表後，所有管理員都能在這裡閱讀。' : '超級管理員上傳報表後會出現在這裡。'}</p>
      {canManage && <button className={styles.btnPrimary} onClick={() => pick('')} disabled={busy}><Upload size={16} />上傳 HTML 報表</button>}
      {notice && <p className={page.status} role="status">{notice}</p>}
    </div>}

    {canManage && <input ref={fileInput} type="file" accept=".html,.htm,text/html" hidden onChange={e => upload(e.target.files?.[0])} />}
  </div>
}
