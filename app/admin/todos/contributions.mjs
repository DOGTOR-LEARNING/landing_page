// Contribution review rules shared by the points table.

export const MAX_POINTS = 10

// The points each contributor gets when the reviewer leaves some unpicked: what the estimate
// leaves after the picked ones, split evenly over the unpicked (earlier rows get the remainder),
// each at least 1. Returns the rows with points filled in, or null when that cannot be worked out.
export function fillPoints(rows, estimate) {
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

// Who to list by default and with how many points: every part's owner (in part order) with
// their own parts' hours, else the assignee (points left to the estimate: '').
export function defaultContributors(todo, members) {
  const rows = []
  for (const s of todo.steps || []) {
    if (!s.assignee?.id) continue
    let row = rows.find(r => r.user_id === s.assignee.id)
    if (!row) rows.push(row = { user_id: s.assignee.id, points: '' })
    if (s.estimate_points) row.points = Math.min((row.points || 0) + s.estimate_points, MAX_POINTS)
  }
  if (!rows.length && todo.assignee?.type === 'user') rows.push({ user_id: todo.assignee.id, points: '' })
  return rows.filter(row => members.some(m => m.id === row.user_id))
}

// The most points a to-do can give: 10, or 10 for each owner when several share it.
export function pointsLimit(todo) {
  const owners = new Set((todo.steps || []).map(s => s.assignee?.id).filter(Boolean))
  return MAX_POINTS * Math.max(1, owners.size)
}
