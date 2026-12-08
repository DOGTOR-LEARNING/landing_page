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

// Who to list by default: every step owner (in step order), else the assignee.
export function defaultContributors(todo, members) {
  const ids = []
  for (const s of todo.steps || []) if (s.assignee?.id && !ids.includes(s.assignee.id)) ids.push(s.assignee.id)
  if (!ids.length && todo.assignee?.type === 'user') ids.push(todo.assignee.id)
  return ids.filter(id => members.some(m => m.id === id))
}
