import { adminProxy, authBackend } from '@/lib/adminProxy'

// 飯糰待辦: the 飯糰 app team's own board (backend: /admin/onigiri-todos).
async function forward(request, { params }) {
  const { path = [] } = await params
  const search = new URL(request.url).search
  return adminProxy(request, ['/admin/onigiri-todos', ...path.map(encodeURIComponent)].join('/') + search, authBackend())
}
export const GET = forward
export const POST = forward
export const PATCH = forward
