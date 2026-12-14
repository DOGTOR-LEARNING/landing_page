// Contribution review rules shared by the points table.

export const MAX_POINTS = 10

// The points each contributor gets when the reviewer leaves some unpicked: their own part's
// estimate when they have one; the others share what the estimate leaves after that, evenly
// (earlier rows get the remainder), each at least 1. Returns the rows with points filled in,
// or null when that cannot be worked out.
export function fillPoints(rows, estimate) {
  rows = rows.map(row => row.points === '' && row.estimate ? { ...row, points: row.estimate } : row)
  const blank = rows.filter(row => row.points === '')
  if (!blank.length) return rows
  const picked = rows.reduce((total, row) => total + (row.points === '' ? 0 : Number(row.points)), 0)
  const rest = (Number(estimate) || 0) - picked
  if (rest < blank.length || rest > MAX_POINTS * blank.length) return null
  const share = Math.floor(rest / blank.length)
  let extra = rest - share * blank.length
  return rows.map(row => {
    if (row.points !== '') return row
    const points = share + (extra > 0 ? 1 : 0)
    if (extra > 0) extra -= 1
    return { ...row, points }
  })
}

// Who to list by default: every part's owner (in part order) with their own parts' hours as
// `estimate`, else the assignee. Points are left unpicked (''): scoring without picking gives
// each person their own estimate.
export function defaultContributors(todo, members) {
  const rows = []
  for (const s of todo.steps || []) {
    if (!s.assignee?.id) continue
    let row = rows.find(r => r.user_id === s.assignee.id)
    if (!row) rows.push(row = { user_id: s.assignee.id, points: '' })
    if (s.estimate_points) row.estimate = Math.min((row.estimate || 0) + s.estimate_points, MAX_POINTS)
  }
  if (!rows.length && todo.assignee?.type === 'user') rows.push({ user_id: todo.assignee.id, points: '' })
  return rows.filter(row => members.some(m => m.id === row.user_id))
}

// The most points a to-do can give: 10, or 10 for each owner when several share it.
export function pointsLimit(todo) {
  const owners = new Set((todo.steps || []).map(s => s.assignee?.id).filter(Boolean))
  return MAX_POINTS * Math.max(1, owners.size)
}

// The member a「who」filter picks out on the points table: 'me' or 'user:<id>'; anything else
// (everyone, an AI, unassigned) shows everyone.
export function filterMember(who, myId) {
  if (who === 'me') return myId
  const match = /^user:(\d+)$/.exec(who || '')
  return match ? Number(match[1]) : null
}

// Whether a week's task is someone's: scored to them, one of its parts is theirs, or it is
// assigned to them.
export function involves(task, userId) {
  if (userId == null) return true
  const todo = task.todo || {}
  return Boolean(task.review?.allocations?.some(item => item.user_id === userId)
    || todo.steps?.some(step => step.assignee?.id === userId)
    || (todo.assignee?.type === 'user' && todo.assignee.id === userId))
}

// Words of a title or description for comparing tasks: each pair of neighbouring Chinese
// characters (「短影音剪輯」→ 短影、影音、音剪、剪輯) and each latin word or number.
export function words(text) {
  const out = new Set()
  for (const run of String(text || '').toLowerCase().match(/[\p{Script=Han}]+|[a-z0-9]+/gu) || []) {
    if (!/[\p{Script=Han}]/u.test(run)) { if (run.length > 1) out.add(run); continue }
    if (run.length === 1) out.add(run)
    for (let i = 0; i + 1 < run.length; i += 1) out.add(run.slice(i, i + 2))
  }
  return out
}

// Scored tasks from earlier weeks most like `todo`, best first. A shared word counts for more
// the rarer it is among the past tasks (so「剪輯」matters more than「調整」), the title more than
// the description, and the same category adds a little. Tasks sharing no word are left out
// unless they are in the same category, which only fill up a short list.
// `past` is [{ todo, review, completed_at }]; returns them with `score` and `shared` words.
export function similarCases(todo, past, limit = 8) {
  const pool = past.filter(task => task.review && task.todo.id !== todo.id)
  const seen = new Set()
  const unique = pool.filter(task => !seen.has(task.todo.id) && seen.add(task.todo.id))
  const docs = unique.map(task => ({ task, title: words(task.todo.title), body: words(task.todo.description) }))
  const df = new Map()
  for (const doc of docs) for (const word of new Set([...doc.title, ...doc.body])) df.set(word, (df.get(word) || 0) + 1)
  const weight = word => Math.log(1 + (docs.length + 1) / ((df.get(word) || 0) + 1))
  const title = words(todo.title)
  const body = words(todo.description)
  const mine = [...title].reduce((total, word) => total + weight(word), 0) || 1
  const scored = docs.map(({ task, title: theirTitle, body: theirBody }) => {
    const shared = [...title].filter(word => theirTitle.has(word))
    let score = shared.reduce((total, word) => total + weight(word), 0) / mine
    const sharedBody = [...body].filter(word => theirBody.has(word) || theirTitle.has(word))
    score += 0.25 * sharedBody.reduce((total, word) => total + weight(word), 0) / ([...body].reduce((total, word) => total + weight(word), 0) || 1)
    const sameArea = Boolean(todo.area_id) && task.todo.area_id === todo.area_id
    return { ...task, score: score + (sameArea ? 0.15 : 0), shared, sameArea, matched: shared.length > 0 || sharedBody.length > 0 }
  })
  const byScore = (a, b) => b.score - a.score || (b.completed_at || '').localeCompare(a.completed_at || '')
  const matched = scored.filter(task => task.matched && task.score >= 0.2).sort(byScore)
  if (matched.length >= limit) return matched.slice(0, limit)
  const fill = scored.filter(task => !matched.includes(task) && task.sameArea).sort(byScore)
  return [...matched, ...fill].slice(0, limit)
}

// Points a past task gave each person who did it: the total over how many shared it.
export function pointsEach(review) {
  const list = review?.allocations || []
  return list.length ? list.reduce((total, item) => total + (Number(item.points) || 0), 0) / list.length : 0
}

// Middle value of a list of numbers, or null for none.
export function median(values) {
  const sorted = values.filter(value => Number.isFinite(value)).sort((a, b) => a - b)
  if (!sorted.length) return null
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}
