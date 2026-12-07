// Whiteboard logic: which category each to-do sits in, how busy each category is,
// and where a category goes on the board when nobody has placed it yet.

export const AREA_STYLE = {
  admin: { tint: '#fff4ea', ink: '#b45a12', sticky: '#ffd9a8', stickyInk: '#5a2d06' },
  dogtor: { tint: '#eef2fb', ink: '#1d3b8f', sticky: '#c8d6f5', stickyInk: '#0e2160' },
  tutoring: { tint: '#e8f5f6', ink: '#0d6f7c', sticky: '#b4e2e6', stickyInk: '#053e46' },
}
export const GROUP_W = 220 // px, the narrowest a category gets on the board
const GAP = 12
export const BOARD_H = 760 // px, the height a stored board_y (0-1) is measured against
export const MAX_STICKIES = 4
const DAY = 24 * 3600 * 1000

export const topAreas = areas => areas.filter(a => !a.parent_id)
export const categoriesOf = (areas, topId) => areas.filter(a => a.parent_id === topId)

// Done in the last 7 days, by completed_at (UTC ISO) against `now` (ms).
export const doneRecently = (todo, now) => todo.status === 'done' && !!todo.completed_at && now - Date.parse(todo.completed_at) < 7 * DAY

// Everything the board needs about one category: its to-dos split by status and how busy it is.
export function groupStats(todos, now) {
  const doing = todos.filter(t => t.status === 'doing')
  const todo = todos.filter(t => t.status === 'todo')
  const done = todos.filter(t => doneRecently(t, now))
  // Work in progress counts double: it is what the team is pushing right now.
  return { doing, todo, done, heat: doing.length * 2 + done.length }
}

// to-dos by category id; to-dos with no (or an unknown) category go under null.
export function byCategory(todos, areas) {
  const known = new Set(areas.filter(a => a.parent_id).map(a => a.id))
  const out = new Map([[null, []]])
  for (const t of todos) {
    const key = known.has(t.area_id) ? t.area_id : null
    if (!out.has(key)) out.set(key, [])
    out.get(key).push(t)
  }
  return out
}

// Title size grows with how busy a category is, from 15px (quiet) to 26px.
export const titleSize = heat => Math.round(15 + Math.min(heat, 10) * 1.1)

// The categories the team is pushing hardest this week, busiest first.
export function hotCategories(areas, groups, limit = 3) {
  return areas.filter(a => a.parent_id && (groups.get(a.id)?.heat || 0) > 0)
    .sort((a, b) => groups.get(b.id).heat - groups.get(a.id).heat || a.sort_order - b.sort_order)
    .slice(0, limit)
}

// Rough rendered height of a category, for laying out the ones nobody has placed.
export function groupHeight(stats) {
  const stickies = Math.min(stats.doing.length, MAX_STICKIES)
  return 58 + Math.ceil(stickies / 2) * 70 + (stats.doing.length > MAX_STICKIES ? 18 : 0) + 22
}

// How many columns of categories fit in an area (two at most, so stickies stay readable), and how wide each one is.
export function columns(width) {
  const cols = Math.min(2, Math.max(1, Math.floor((width + GAP) / (GROUP_W + GAP))))
  return { cols, groupW: Math.floor((width - GAP * (cols - 1)) / cols) }
}

// A category with nothing open and nothing finished this week is idle: it is listed
// as a small tag under the area instead of taking room on the board.
export const isIdle = stats => !stats.doing.length && !stats.todo.length && !stats.done.length

// Pixel positions for every category in an area of `width` px. A placed category
// (board_x / board_y) keeps its spot; the rest fill columns top to bottom, each
// into the column that is currently shortest, below anything placed there.
export function layout(categories, statsOf, width) {
  const { cols, groupW } = columns(width)
  const spare = Math.max(0, width - groupW)
  const colX = i => cols === 1 ? 0 : Math.round(i * spare / (cols - 1))
  const placed = new Map()
  const bottoms = Array(cols).fill(0)
  for (const c of categories) {
    if (c.board_x == null || c.board_y == null) continue
    const pos = { x: Math.round(c.board_x * spare), y: Math.round(c.board_y * (BOARD_H - 80)) }
    placed.set(c.id, pos)
    const col = cols === 1 ? 0 : Math.min(cols - 1, Math.round(pos.x / Math.max(1, spare) * (cols - 1)))
    bottoms[col] = Math.max(bottoms[col], pos.y + groupHeight(statsOf(c.id)) + 16)
  }
  for (const c of categories) {
    if (placed.has(c.id)) continue
    const col = bottoms.indexOf(Math.min(...bottoms))
    placed.set(c.id, { x: colX(col), y: bottoms[col] })
    bottoms[col] += groupHeight(statsOf(c.id)) + 16
  }
  return placed
}

// Where a category dropped at pixel (x, y) is stored: fractions of the area.
export function toFraction(x, y, width) {
  const spare = Math.max(1, width - columns(width).groupW)
  const clamp = v => Math.min(1, Math.max(0, Math.round(v * 1000) / 1000))
  return { board_x: clamp(x / spare), board_y: clamp(y / (BOARD_H - 80)) }
}

// A small, stable tilt per sticky so the board looks hand-placed.
export const tilt = id => ((id * 37) % 7 - 3) * 0.6

// People working on a category, most to-dos first.
export function peopleIn(todos) {
  const count = new Map()
  for (const t of todos) {
    if (t.assignee?.type !== 'user') continue
    const entry = count.get(t.assignee.id) || { assignee: t.assignee, n: 0 }
    entry.n += 1
    count.set(t.assignee.id, entry)
  }
  return [...count.values()].sort((a, b) => b.n - a.n).map(e => e.assignee)
}
