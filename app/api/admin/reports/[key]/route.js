import { NextResponse } from 'next/server'
import { REPORT_KEY, REPORT_MANAGE_ROLES, REPORT_VIEW_ROLES, missingBucket, reportBucket, requireRole, withReadingAids } from '@/lib/adminReports'

// The report runs in an opaque-origin sandbox (here and in the admin page's
// iframe): its script can calculate, print and download, but cannot read the
// admin session or call the admin API.
const SANDBOX = 'sandbox allow-scripts allow-downloads allow-modals allow-popups allow-popups-to-escape-sandbox'

export async function GET(request, { params }) {
  const { error } = await requireRole(request, REPORT_VIEW_ROLES)
  if (error) return error
  const { key } = await params
  if (!REPORT_KEY.test(key)) return NextResponse.json({ success: false, message: '找不到報表' }, { status: 404 })
  const bucket = await reportBucket()
  if (!bucket) return missingBucket()
  const object = await bucket.get(`${key}.html`)
  if (!object) return NextResponse.json({ success: false, message: '找不到報表' }, { status: 404 })
  return new Response(withReadingAids(await object.text()), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'Content-Security-Policy': `${SANDBOX}; frame-ancestors 'self'`,
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

export async function DELETE(request, { params }) {
  const { error } = await requireRole(request, REPORT_MANAGE_ROLES)
  if (error) return error
  const { key } = await params
  if (!REPORT_KEY.test(key)) return NextResponse.json({ success: false, message: '找不到報表' }, { status: 404 })
  const bucket = await reportBucket()
  if (!bucket) return missingBucket()
  await bucket.delete(`${key}.html`)
  return NextResponse.json({ success: true })
}
