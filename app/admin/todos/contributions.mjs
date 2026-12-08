// Contribution review rules shared by the points table.

export const MAX_POINTS = 10

// The points each contributor gets when the reviewer leaves some unpicked: one person alone
// gets the estimate; with several, a single unpicked one gets what the estimate leaves.
// Returns the rows with points filled in, or null when that cannot be worked out.
export function fillPoints(rows, estimate) {
  const blank = rows.filter(row => row.points === '')
  if (!blank.length) return rows
  const picked = rows.reduce((total, row) => total + (row.points === '' ? 0 : Number(row.points)), 0)
  const rest = (Number(estimate) || 0) - picked
  if (blank.length > 1 || rest < 1 || rest > MAX_POINTS) return null
  return rows.map(row => row.points === '' ? { ...row, points: rest } : row)
}
