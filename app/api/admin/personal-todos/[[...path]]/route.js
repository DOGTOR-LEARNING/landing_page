import { adminProxy, authBackend } from '@/lib/adminProxy'

// 個人待辦: each employee's private to-dos (backend: /admin/personal-todos).
async function forward(request, { params }) {
  const { path = [] } = await params
  const search = new URL(request.url).search
  return adminProxy(request, ['/admin/personal-todos', ...path.map(encodeURIComponent)].join('/') + search, authBackend())
}
export const GET = forward
export const POST = forward
export const PATCH = forward
export const DELETE = forward
