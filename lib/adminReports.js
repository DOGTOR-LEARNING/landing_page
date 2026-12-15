import { NextResponse } from 'next/server'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { ADMIN_COOKIE, authBackend, checkOrigin } from './adminProxy'
import { fetchNoRedirect } from './backendFetch'

// Internal reports (valuation, shareholder material) are HTML files kept in the
// private R2 bucket ADMIN_REPORTS, never in this repository: the repository is
// public. Only admins can read them; only super admins can upload or remove.

export const REPORT_VIEW_ROLES = ['super_admin', 'admin']
export const REPORT_MANAGE_ROLES = ['super_admin']
export const REPORT_MAX_BYTES = 5 * 1024 * 1024
export const REPORT_KEY = /^[a-z0-9][a-z0-9-]{0,79}$/

const deny = (message, status) => NextResponse.json({ success: false, message }, { status, headers: { 'Cache-Control': 'no-store' } })

/** Returns { profile } for an employee with one of `roles`, or { error } with the response to send. */
export async function requireRole(request, roles) {
  if (!checkOrigin(request)) return { error: deny('請從本站後台操作', 403) }
  const token = request.cookies.get(ADMIN_COOKIE)?.value
  if (!token || !authBackend()) return { error: deny('請先登入員工帳號', 401) }
  try {
    const identity = await fetchNoRedirect(`${authBackend()}/admin/auth/me`, {
      headers: { Authorization: `Bearer ${token}` }, cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!identity.ok) return { error: deny('登入已失效，請重新登入', 401) }
    const profile = (await identity.json()).data || {}
    if (!(profile.permissions || []).includes('admin.access') || !roles.includes(profile.role)) {
      return { error: deny('只有管理員可以查看內部報表', 403) }
    }
    return { profile }
  } catch {
    return { error: deny('驗證服務暫時無法使用', 502) }
  }
}

export async function reportBucket() {
  const { env } = await getCloudflareContext({ async: true })
  return env.ADMIN_REPORTS || null
}

export const missingBucket = () => deny('尚未設定報表儲存空間（ADMIN_REPORTS）', 503)

export function reportTitle(html, fallback) {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const title = match?.[1].replace(/\s+/g, ' ').trim()
  return (title || fallback).slice(0, 120)
}

/** The data date a report states about itself: a `"updated":"YYYY-MM-DD"` field, else none. */
export function reportDate(html) {
  return html.match(/"updated"\s*:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1] || ''
}

// Reading aids added to every report when it is served, so each new upload gets
// them without editing the file: section highlight in the report's own nav,
// expand/collapse all, wide tables that scroll sideways, back to top, external
// links in a new tab, and a reading-progress line. All names carry an `xr-`
// prefix so they cannot collide with the report's own CSS and script.
const READING_AIDS = `
<style id="xr-style">
.xr-progress{position:fixed;inset:0 auto auto 0;height:3px;width:0;background:#f3b338;z-index:60;transition:width .1s linear}
.xr-tools{position:fixed;right:18px;bottom:18px;display:flex;flex-direction:column;gap:8px;z-index:60}
.xr-tools button{font:700 13px/1.2 system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;color:#06344b;background:#fff;border:1px solid #b6cfe4;border-radius:999px;padding:9px 14px;box-shadow:0 6px 16px rgba(6,52,75,.14);cursor:pointer}
.xr-tools button:hover{background:#eaf4fb;border-color:#2868a6}
.xr-tools .xr-top{opacity:0;pointer-events:none;transition:opacity .2s}
.xr-tools .xr-top.xr-on{opacity:1;pointer-events:auto}
.xr-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;max-width:100%}
nav a.xr-current{color:#2868a6;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:.45em}
@media print{.xr-progress,.xr-tools{display:none!important}}
</style>
<script id="xr-script">
(() => {
  'use strict';
  const doc = document;
  const bar = doc.createElement('div'); bar.className = 'xr-progress'; bar.setAttribute('aria-hidden', 'true');
  const tools = doc.createElement('div'); tools.className = 'xr-tools';
  const details = [...doc.querySelectorAll('details')];
  const toggle = doc.createElement('button'); toggle.type = 'button';
  const setToggle = () => { toggle.textContent = details.length && details.every(d => d.open) ? '收合全部明細' : '展開全部明細'; };
  toggle.addEventListener('click', () => { const open = !details.every(d => d.open); details.forEach(d => { d.open = open; }); setToggle(); });
  details.forEach(d => d.addEventListener('toggle', setToggle));
  const top = doc.createElement('button'); top.type = 'button'; top.className = 'xr-top'; top.textContent = '↑ 回到頂端';
  top.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  if (details.length > 1) { setToggle(); tools.append(toggle); }
  tools.append(top);
  doc.body.append(bar, tools);

  doc.querySelectorAll('table').forEach(table => {
    if (/auto|scroll/.test(getComputedStyle(table.parentElement).overflowX)) return;
    const box = doc.createElement('div'); box.className = 'xr-scroll';
    table.replaceWith(box); box.append(table);
  });

  doc.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href');
    if (/^https?:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
  });

  const navLinks = [...doc.querySelectorAll('nav a[href^="#"]')];
  const sections = navLinks.map(a => doc.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)))).filter(Boolean);
  const onScroll = () => {
    const max = doc.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
    top.classList.toggle('xr-on', scrollY > innerHeight);
    let current = null;
    for (const section of sections) if (section.getBoundingClientRect().top <= 90) current = section.id;
    navLinks.forEach(a => {
      const on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('xr-current', on);
      if (on) { a.setAttribute('aria-current', 'location'); const row = a.parentElement; if (row.scrollWidth > row.clientWidth) row.scrollLeft = a.offsetLeft - 16; }
      else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();
</script>`

export function withReadingAids(html) {
  const index = html.toLowerCase().lastIndexOf('</body>')
  return index === -1 ? html + READING_AIDS : html.slice(0, index) + READING_AIDS + html.slice(index)
}
