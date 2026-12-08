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
