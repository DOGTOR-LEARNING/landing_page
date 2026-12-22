'use client'

import { createContext, useContext, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Megaphone, Mail, ClipboardList, Users, ShieldCheck, Settings, LogOut, ReceiptText, MessagesSquare, Bot, ListTodo, BookOpen, PawPrint, Bell, ArrowUpRight, Menu, X, ChevronRight, Blocks, MonitorPlay, Gift, FileBarChart, ListChecks, ChevronLeft } from 'lucide-react'
import styles from './admin.module.css'

const AdminContext = createContext(null)
export const useAdmin = () => useContext(AdminContext)
// Sidebar sections. Pages are listed in NAV in this order; a section folds open or shut
// (remembered per browser) and, until it is touched, is open only while one of its pages shows.
export const NAV_GROUPS = [
  { key: 'home', title: null },
  { key: 'company', title: '公司管理', short: '公司' },
  { key: 'dogtor', title: 'Dogtor App 管理', short: 'App' },
  { key: 'projects', title: '其他專案', short: '專案' },
  { key: 'account', title: null },
]
// `short` is the label under the icon when the sidebar is collapsed: keep it within 4 characters.
export const NAV = [
  { href: '/admin', group: 'home', title: '工作總覽', short: '總覽', icon: LayoutDashboard, permission: 'admin.access', desc: '從這裡開始今天的工作' },
  { href: '/admin/todos', group: 'company', title: '待辦', short: '待辦', icon: ListTodo, permission: 'todos.view', desc: '討論後的待辦、負責人與期限，Team Lead 也會幫忙更新' },
  { href: '/admin/ai-team', group: 'company', title: 'AI Team', short: 'AI Team', icon: MessagesSquare, permission: 'chat.view', desc: '和夥伴、AI 角色一起討論，@Finance 就能請 AI 回覆' },
  { href: '/admin/finance', group: 'company', title: '財務報帳', short: '報帳', icon: ReceiptText, permission: 'finance.view', desc: '說明＋收據交給 AI 記帳，自動存 Drive、寫 Notion；每月收入由 AI 整理' },
  { href: '/admin/reports', group: 'company', title: '內部報表', short: '報表', icon: FileBarChart, permission: 'admin.access', roles: ['super_admin', 'admin'], internal: true, desc: '估值、投入與營運盤點等股東層級報表，只有管理員看得到' },
  { href: '/admin/team/users', group: 'company', title: '員工管理', short: '員工', icon: Users, permission: 'users.view', desc: '讓每位夥伴都有自己的工作入口' },
  { href: '/admin/team/roles', group: 'company', title: '角色與權限', short: '權限', icon: ShieldCheck, permission: 'users.view', desc: '清楚掌握團隊的功能存取範圍' },
  { href: '/admin/team/modules', group: 'company', title: '功能模組負責人', short: '模組', icon: Blocks, permission: 'admin.access', internal: true, desc: '我們有哪些功能模組、用了哪些技術、由誰負責' },
  { href: '/admin/ai-team/agents', group: 'company', title: 'AI 角色與用量', short: 'AI 角色', icon: Bot, permission: 'agents.view', desc: '調整 AI 角色設定，查看使用次數與費用' },
  { href: '/admin/push', group: 'dogtor', title: '系統廣播', short: '廣播', icon: Megaphone, permission: 'push.view', desc: '讓重要消息，準時抵達每一位用戶' },
  { href: '/admin/email', group: 'dogtor', title: '指定用戶通知', short: '用戶通知', icon: Mail, permission: 'push.view', desc: '把合適的消息，傳給需要的人' },
  { href: '/admin/announcements', group: 'dogtor', title: 'App 公告', short: '公告', icon: ClipboardList, permission: 'announcements.view', desc: '管理公告、發布狀態與版本更新' },
  { href: '/admin/knowledge', group: 'dogtor', title: 'AI 知識庫', short: '知識庫', icon: BookOpen, permission: 'knowledge.view', desc: '汪汪題與 LINE 回答產品問題時依據的文件，存檔一分鐘內生效' },
  { href: '/admin/nest', group: 'dogtor', title: '寵物窩', short: '寵物窩', icon: PawPrint, permission: 'nest.manage', desc: '寵物、擺件、背景、留言貼圖的目錄與上下架，以及客服補發' },
  { href: '/admin/house-ads', group: 'dogtor', title: '自家廣告', short: '廣告', icon: MonitorPlay, permission: ['ads.view', 'ads.manage', 'ads.submit'], desc: '用自己的影片和 banner 取代部分 AdMob 廣告，可指定地區與年級；廣告商在這裡送審' },
  { href: '/admin/gifts', group: 'dogtor', title: '捐贈配對', short: '捐贈', icon: Gift, permission: 'grants.view', desc: '民眾捐出的 Pro 授權碼，配對給需要的學生後自動感謝捐贈人' },
  { href: '/admin/onigiri-todos', group: 'projects', title: '飯糰待辦', short: '飯糰待辦', icon: ListChecks, permission: 'onigiri.todos', desc: '飯糰 App 團隊的待辦、負責人與期限，只有飯糰團隊成員和超級管理員看得到' },
  { href: '/admin/settings', group: 'account', title: '帳號設定', short: '設定', icon: Settings, permission: 'admin.access', desc: '管理你的個人登入密碼' },
]

/**
 * An account that can only submit house ads: an outside advertiser, not a
 * colleague. Same rule as backend/app/routers/admin_auth.py::is_advertiser_only.
 */
const ADVERTISER_PERMISSIONS = ['admin.access', 'ads.submit']
export const isAdvertiserOnly = user => user?.role === 'staff' && user.permissions.includes('ads.submit')
  && user.permissions.every(code => ADVERTISER_PERMISSIONS.includes(code))
/** 飯糰成員: the separate 飯糰 app team. Same rule as backend/app/admin_auth.py::is_onigiri_member. */
export const isOnigiriMember = user => user?.role === 'onigiri'
const ONIGIRI_PAGES = ['/admin/onigiri-todos', '/admin/settings']
export const adminHome = user => isAdvertiserOnly(user) ? '/admin/house-ads' : isOnigiriMember(user) ? '/admin/onigiri-todos' : '/admin'

const advertiserAdsPage = {
  ...NAV.find(item => item.href === '/admin/house-ads'),
  title: '我的廣告',
  short: '我的廣告',
  desc: '提交廣告素材，查看審核進度與投放成效。',
}
const advertiserNav = [advertiserAdsPage, NAV.find(item => item.href === '/admin/settings')]
const onigiriNav = NAV.filter(item => ONIGIRI_PAGES.includes(item.href))

/**
 * Whether the user may open a NAV item. Its `permission` is one code, or a
 * list of which any one is enough; `internal` pages (team details) are never
 * shown to advertisers; `roles` limits a page to those account roles. 飯糰成員
 * only ever open the 飯糰 board and their account settings.
 */
export const permits = (user, permission, item) => (!item?.internal || !isAdvertiserOnly(user))
  && (!isOnigiriMember(user) || ONIGIRI_PAGES.includes(item?.href))
  && (!item?.roles || item.roles.includes(user.role))
  && [].concat(permission).some(code => user.permissions.includes(code))

const KIND_LABEL = { onigiri_assigned: '飯糰待辦', mention: '提到你', decision: '請你決策', todo_assigned: '指派待辦', todo_changed: '待辦更新', todo_done: '待辦完成', todo_digest: '今日待辦', test: '測試' }

function NotificationBell() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const box = useRef(null)
  async function load() {
    try {
      const response = await fetch('/api/admin/notifications?limit=20', { cache: 'no-store' })
      const data = await response.json()
      if (data.success) { setItems(data.data); setUnread(data.unread) }
    } catch { /* the bell retries on the next tick */ }
  }
  useEffect(() => {
    load()
    const timer = setInterval(load, 30000)
    const close = e => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => { clearInterval(timer); document.removeEventListener('mousedown', close) }
  }, [])
  async function read(ids, all = false) {
    await fetch('/api/admin/notifications/read', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, all }) }).catch(() => {})
    load()
  }
  function openItem(item) {
    if (!item.read) read([item.id])
    setOpen(false)
    router.push(item.kind === 'onigiri_assigned' ? '/admin/onigiri-todos' : item.room_id ? `/admin/ai-team?room=${item.room_id}&message=${item.message_id || ''}` : item.todo_id ? `/admin/todos?todo=${item.todo_id}`
      : item.kind === 'todo_digest' ? '/admin/todos?who=me&focus=week' : '/admin')
  }
  const when = iso => new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
  return <div className={styles.bell} ref={box}>
    <button className={styles.bellButton} onClick={() => setOpen(o => !o)} aria-label={`通知${unread ? `（${unread} 則未讀）` : ''}`} aria-expanded={open}><Bell size={19} />{unread > 0 && <span className={styles.bellCount}>{unread > 99 ? '99+' : unread}</span>}</button>
    {open && <div className={styles.bellPanel} role="dialog" aria-label="通知">
      <div className={styles.bellHead}><strong>通知</strong>{unread > 0 && <button onClick={() => read([], true)}>全部標為已讀</button>}</div>
      {!items.length ? <p className={styles.bellEmpty}>目前沒有通知。有人 @你、請你決策或指派待辦時會出現在這裡。</p>
        : <ul>{items.map(item => <li key={item.id}><button className={item.read ? '' : styles.bellUnread} onClick={() => openItem(item)}>
          <span className={styles.bellKind}>{KIND_LABEL[item.kind] || '通知'}</span><strong>{item.title}</strong>{item.body && <span className={styles.bellBody}>{item.body}</span>}<time>{when(item.created_at)}</time>
        </button></li>)}</ul>}
      <Link href="/admin/settings#notifications" className={styles.bellFoot} onClick={() => setOpen(false)}>推播通知設定 →</Link>
    </div>}
  </div>
}

export async function adminFetch(url, options) {
  const response = await fetch(url, options)
  if (response.status === 401 && !url.endsWith('/login')) window.dispatchEvent(new Event('admin-session-expired'))
  return response
}

export default function AdminWorkspace({ children }) {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  // Desktop only: the sidebar folds into a narrow rail of icons with short labels. Remembered per browser.
  const [collapsed, setCollapsed] = useState(false)
  const [serviceError, setServiceError] = useState('')
  const [loggingOut, setLoggingOut] = useState(false)
  const login = pathname === '/admin/login' || pathname === '/admin/activate'
  const advertiser = isAdvertiserOnly(user)
  const onigiri = isOnigiriMember(user)
  const home = adminHome(user)
  const redirectToAds = (advertiser || onigiri) && pathname === '/admin'

  useEffect(() => {
    if (redirectToAds) router.replace(home)
  }, [redirectToAds, home, router])

  useEffect(() => {
    let active = true
    async function check() {
      try {
        const response = await fetch('/api/admin/auth/me', { cache: 'no-store' })
        const data = await response.json()
        if (!active) return
        if (response.ok && data.success) { setUser(data.data); setServiceError('') }
        else if (response.status === 401) { setUser(null); if (!login) router.replace('/admin/login') }
        else { setUser(null); setServiceError(data.message || '後台服務暫時無法使用') }
      } catch { if (active) { setUser(null); setServiceError('無法連線至後台服務') } }
      finally { if (active) setLoading(false) }
    }
    check()
    const timer = setInterval(check, 60000)
    const expire = () => { setUser(null); router.replace('/admin/login') }
    window.addEventListener('admin-session-expired', expire)
    return () => { active = false; clearInterval(timer); window.removeEventListener('admin-session-expired', expire) }
  }, [login, router])

  useEffect(() => { setMobileOpen(false) }, [pathname])

  useEffect(() => {
    try { setCollapsed(localStorage.getItem('admin-sidebar-collapsed') === '1') } catch { /* storage blocked: start expanded */ }
  }, [])
  // Sections the person opened or folded, remembered per browser. One they never touched is
  // open only while one of its pages is showing, so the sidebar stays short.
  const [openGroups, setOpenGroups] = useState({})
  useEffect(() => {
    try { setOpenGroups(JSON.parse(localStorage.getItem('admin-nav-groups') || '{}')) } catch { /* storage blocked: all open */ }
  }, [])
  function toggleGroup(key, open) {
    setOpenGroups(current => {
      const next = { ...current, [key]: !open }
      try { localStorage.setItem('admin-nav-groups', JSON.stringify(next)) } catch { /* not remembered */ }
      return next
    })
  }
  function toggleCollapsed() {
    setCollapsed(value => {
      try { localStorage.setItem('admin-sidebar-collapsed', value ? '0' : '1') } catch { /* not remembered */ }
      return !value
    })
  }

  // The public site's body is navy; behind the admin it must be light, or it
  // shows through when iOS moves the page for the keyboard.
  useEffect(() => {
    const previous = document.body.style.backgroundColor
    document.body.style.backgroundColor = '#f3f6f9'
    return () => { document.body.style.backgroundColor = previous }
  }, [])

  // The admin is installable as a PWA; the service worker also receives pushes.
  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/admin-sw.js', { scope: '/admin/' }).catch(() => {})
  }, [])

  async function logout() {
    setLoggingOut(true)
    try {
      const response = await fetch('/api/admin/auth/logout', { method: 'POST' })
      if (!response.ok && response.status !== 401) { setServiceError('登出未完成，請重試'); return }
      setUser(null); router.replace('/admin/login')
    } catch { setServiceError('無法連線，請重試登出') }
    finally { setLoggingOut(false) }
  }
  if (login) return <div className={styles.workspace}><AdminContext.Provider value={{ user, setUser }}>{children}</AdminContext.Provider></div>
  if (loading || !user) return <div className={styles.workspace}><div className={styles.sessionLoading} role="status">{serviceError || '正在確認登入狀態…'}{serviceError && <button className={styles.btnSecondary} onClick={() => window.location.reload()}>重新連線</button>}</div></div>
  if (redirectToAds) return <div className={styles.workspace}><div className={styles.sessionLoading} role="status">{onigiri ? '正在開啟飯糰待辦…' : '正在開啟我的廣告…'}</div></div>
  const current = NAV.find(item => item.href === pathname) || NAV[0]
  const allowed = permits(user, current.permission, current)
  const navigation = advertiser ? advertiserNav : onigiri ? onigiriNav : NAV
  const heading = advertiser ? advertiserNav.find(item => item.href === pathname) || advertiserAdsPage : current
  const workspaceTitle = advertiser ? 'Dogtor 廣告合作' : onigiri ? '飯糰團隊' : '團隊工作台'
  const roleLabel = advertiser ? '廣告合作夥伴' : ({ super_admin: '超級管理員', admin: '管理員', staff: '團隊成員', onigiri: '飯糰成員' })[user.role]

  // The chat is a full-screen app on phones (no page heading, only the messages scroll).
  const immersive = pathname === '/admin/ai-team'
  const knowledge = pathname === '/admin/knowledge'
  return <AdminContext.Provider value={{ user, setUser }}>
    <div className={`${styles.workspace} ${immersive ? styles.immersive : ''} ${collapsed ? styles.collapsed : ''}`}>
      {mobileOpen && <button className={styles.mobileScrim} onClick={() => setMobileOpen(false)} aria-label="關閉導航" />}
      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ''}`}>
        <Link href={home} className={styles.brand}><img src="/dogtor_eng_logo.svg" alt="Dogtor" /><img src="/dogtor_logo.svg" alt="逗課" /><span className={styles.brandCaption}>{advertiser ? 'AD PARTNERS' : onigiri ? '飯糰 TEAM' : 'TEAM WORKSPACE'}</span></Link>
        <button className={styles.mobileClose} aria-label="關閉導航" onClick={() => setMobileOpen(false)}><X size={20} /></button>
        <p className={styles.navLabel}>工作空間</p>
        <nav aria-label="後台導航" className={styles.navList}>
          {NAV_GROUPS.map(group => {
            const items = navigation.filter(item => (item.group || 'home') === group.key && permits(user, item.permission, item))
            if (!items.length) return null
            const link = ({ href, title, short, icon: Icon }) => <Link key={href} href={href} title={collapsed ? title : undefined} className={`${styles.navItem} ${pathname === href ? styles.navActive : ''}`} aria-current={pathname === href ? 'page' : undefined}><Icon size={19} /><span className={styles.fullLabel}>{title}</span><span className={styles.shortLabel}>{short}</span>{pathname === href && <ChevronRight size={16} />}</Link>
            // Advertisers and 飯糰成員 have two pages: no sections to fold.
            if (!group.title || advertiser || onigiri) return <div key={group.key} className={group.key === 'account' ? styles.navAccount : styles.navGroupItems}>{items.map(link)}</div>
            const open = (collapsed && !mobileOpen) || (openGroups[group.key] ?? items.some(item => item.href === pathname))
            return <div key={group.key} className={styles.navGroup}>
              <button type="button" className={styles.navGroupHead} onClick={() => { if (!collapsed || mobileOpen) toggleGroup(group.key, open) }} aria-expanded={open}>
                <span className={styles.fullLabel}>{group.title}</span><span className={styles.shortLabel}>{group.short}</span><ChevronRight size={14} className={open ? styles.navGroupOpen : ''} />
              </button>
              {open && <div className={styles.navGroupItems}>{items.map(link)}</div>}
            </div>
          })}
        </nav>
        <div className={styles.sidebarFoot}>
          <Link href="/" className={styles.websiteLink} title={collapsed ? '前往 Dogtor 官網' : undefined}><span className={styles.fullLabel}>前往 Dogtor 官網</span><span className={styles.shortLabel}>官網</span><ArrowUpRight size={16} /></Link>
          <div className={styles.profile}><span className={styles.avatar}>{user.display_name.slice(0, 1)}</span><div><strong>{user.display_name}</strong><span>{roleLabel}</span></div><button onClick={logout} disabled={loggingOut} aria-label="登出" title="登出"><LogOut size={18} /><span className={styles.shortLabel}>登出</span></button></div>
        </div>
      </aside>
      {/* Outside the aside, whose scrolling would clip a button sitting on its edge. */}
      <button type="button" className={styles.collapseToggle} onClick={toggleCollapsed} aria-label={collapsed ? '展開側欄' : '收合側欄'} title={collapsed ? '展開側欄' : '收合側欄'} aria-expanded={!collapsed}>{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>
      <div className={styles.workArea}>
        <header className={styles.topbar}><div><button className={styles.mobileMenu} onClick={() => setMobileOpen(true)} aria-label="開啟導航"><Menu size={21} /></button><span>{workspaceTitle}</span><ChevronRight size={14} /><strong>{heading.title}</strong></div>{!advertiser && <div className={styles.topbarRight}><span className={styles.internalBadge}><span />內部管理系統</span><NotificationBell /></div>}</header>
        <main className={`${styles.workMain} ${knowledge ? styles.knowledgeMain : ''}`} id="admin-content">
          {((!knowledge && pathname !== '/admin') || !allowed) && <div className={styles.pageHeading}><div><p className={styles.eyebrow}>DOGTOR / WORKSPACE</p><h1>{heading.title}</h1><p>{heading.desc}</p></div><span className={styles.dateLabel}>{new Intl.DateTimeFormat('zh-TW', { timeZone: 'Asia/Taipei', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())}</span></div>}
          {serviceError && <p role="alert" className={styles.loginError}>{serviceError}</p>}
          {allowed ? children : <div className={styles.emptyState}><ShieldCheck size={32} /><h2>此功能尚未開放給你的帳號</h2><p>請聯絡管理員調整存取權限。</p><Link href={home}>{advertiser ? '回我的廣告' : onigiri ? '回飯糰待辦' : '回工作總覽'}</Link></div>}
          <p className={styles.workspaceFooter}>Dogtor 逗課 · 讓學習更有趣，也讓工作更輕鬆。</p>
        </main>
      </div>
    </div>
  </AdminContext.Provider>
}
