import { NextResponse } from 'next/server'
import { REPORT_KEY, REPORT_MANAGE_ROLES, REPORT_MAX_BYTES, REPORT_VIEW_ROLES, missingBucket, reportBucket, reportDate, reportTitle, requireRole } from '@/lib/adminReports'

const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } })

export async function GET(request) {
  const { error } = await requireRole(request, REPORT_VIEW_ROLES)
  if (error) return error
  const bucket = await reportBucket()
  if (!bucket) return missingBucket()
  const listed = await bucket.list({ include: ['customMetadata'] })
  // A file put in the bucket directly (wrangler r2 object put) has no metadata: read its title from the HTML.
  const reports = await Promise.all(listed.objects.filter(object => object.key.endsWith('.html')).map(async object => {
    let meta = object.customMetadata || {}
    if (!meta.title) {
      const html = await (await bucket.get(object.key))?.text() || ''
      meta = { title: reportTitle(html, object.key), dataDate: reportDate(html) }
    }
    return {
      key: object.key.replace(/\.html$/, ''),
      title: meta.title,
      dataDate: meta.dataDate || '',
      uploadedBy: meta.uploadedBy || '',
      uploaded: object.uploaded,
      size: object.size,
    }
  }))
  reports.sort((a, b) => new Date(b.uploaded) - new Date(a.uploaded))
  return json({ success: true, data: reports })
}

// Upload or replace a report: multipart form with `file` (an .html file) and an optional `key`.
export async function POST(request) {
  const { error, profile } = await requireRole(request, REPORT_MANAGE_ROLES)
  if (error) return error
  const bucket = await reportBucket()
  if (!bucket) return missingBucket()
  const form = await request.formData().catch(() => null)
  const file = form?.get('file')
  if (!file || typeof file === 'string') return json({ success: false, message: '請選擇一個 HTML 檔' }, 400)
  if (file.size > REPORT_MAX_BYTES) return json({ success: false, message: '檔案超過 5 MB' }, 413)
  const html = await file.text()
  if (!/<html[\s>]/i.test(html)) return json({ success: false, message: '這不是 HTML 報表檔' }, 400)
  const fallback = file.name.replace(/\.html?$/i, '')
  const key = String(form.get('key') || fallback).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)
  if (!REPORT_KEY.test(key)) return json({ success: false, message: '檔名請用英文、數字或連字號' }, 400)
  await bucket.put(`${key}.html`, html, {
    httpMetadata: { contentType: 'text/html; charset=utf-8' },
    customMetadata: { title: reportTitle(html, fallback), dataDate: reportDate(html), uploadedBy: profile.display_name || '' },
  })
  return json({ success: true, data: { key } })
}
