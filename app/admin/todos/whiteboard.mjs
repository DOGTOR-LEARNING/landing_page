// Whiteboard logic: which category each to-do sits in, how busy each category is,
// and where a category goes on the board when nobody has placed it yet.

import { isOverdue, taipeiToday, touchesWeek } from './filters.mjs'

export const AREA_STYLE = {
  admin: { tint: '#fff4ea', ink: '#b45a12', sticky: '#ffd9a8', stickyInk: '#5a2d06' },
  dogtor: { tint: '#eef2fb', ink: '#1d3b8f', sticky: '#c8d6f5', stickyInk: '#0e2160' },
  tutoring: { tint: '#e8f5f6', ink: '#0d6f7c', sticky: '#b4e2e6', stickyInk: '#053e46' },
}
// The 飯糰 board's three areas reuse the same palettes.
AREA_STYLE.product = AREA_STYLE.admin
AREA_STYLE.tech = AREA_STYLE.dogtor
AREA_STYLE.team = AREA_STYLE.tutoring
export const GROUP_W = 220 // px, the narrowest a category gets on the board
const GAP = 12
export const MAX_STICKIES = 4
const DAY = 24 * 3600 * 1000

export const topAreas = areas => areas.filter(a => !a.parent_id)
export const categoriesOf = (areas, topId) => areas.filter(a => a.parent_id === topId)

// Done in the last 7 days, by completed_at (UTC ISO) against `now` (ms).
export const doneRecently = (todo, now) => todo.status === 'done' && !!todo.completed_at && now - Date.parse(todo.completed_at) < 7 * DAY

const PRIORITY_RANK = { high: 0, normal: 1, low: 2 }
// Most important first: high priority, then the earliest due date, then no due date.
export const byImportance = (a, b) => (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1)
  || (a.due_date || '9999').localeCompare(b.due_date || '9999') || a.id - b.id

// Everything the board needs about one category: its to-dos split by status, how busy it
// is (heat) and where it ranks on the board (rank: heat plus its open high-priority work).
// week: the open to-dos on the board as stickies, the ones whose days touch this week or
// that are overdue; in progress first, then by importance. `today` is YYYY-MM-DD (Taiwan).
export function groupStats(todos, now, today = taipeiToday(now)) {
  const doing = todos.filter(t => t.status === 'doing').sort(byImportance)
  const todo = todos.filter(t => t.status === 'todo').sort(byImportance)
  const week = [...doing, ...todo].filter(t => touchesWeek(t, today) || isOverdue(t, today))
  const done = todos.filter(t => doneRecently(t, now))
  const high = [...doing, ...todo].filter(t => t.priority === 'high').length
  // Work in progress counts double: it is what the team is pushing right now.
  const heat = doing.length * 2 + done.length
  return { doing, todo, done, week, heat, rank: heat + high * 2 }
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
    .sort((a, b) => groups.get(b.id).rank - groups.get(a.id).rank || a.sort_order - b.sort_order)
    .slice(0, limit)
}

// Rough rendered height of a category, for laying out the ones nobody has placed.
export function groupHeight(stats) {
  const shown = stats.week || []
  const stickies = Math.min(shown.length, MAX_STICKIES)
  return 58 + Math.ceil(stickies / 2) * 70 + (shown.length > MAX_STICKIES ? 18 : 0) + 22
}

// How many columns of categories fit in an area (two at most, so stickies stay readable), and how wide each one is.
export function columns(width) {
  const cols = Math.min(2, Math.max(1, Math.floor((width + GAP) / (GROUP_W + GAP))))
  return { cols, groupW: Math.floor((width - GAP * (cols - 1)) / cols) }
}

// A category with nothing open and nothing finished this week is idle: it is listed
// as a small tag under the area instead of taking room on the board.
export const isIdle = stats => !stats.doing.length && !stats.todo.length && !stats.done.length

// Categories in board order: the highest rank first (important and busy work on top),
// ties by the categories' own order.
export const byRank = statsOf => (a, b) => (statsOf(b.id).rank || 0) - (statsOf(a.id).rank || 0) || a.sort_order - b.sort_order || a.id - b.id

// Pixel positions for every category in an area of `width` px: in rank order, each into
// the column that is currently shortest, so the top of the area holds the top categories.
export function layout(categories, statsOf, width) {
  const { cols, groupW } = columns(width)
  const spare = Math.max(0, width - groupW)
  const colX = i => cols === 1 ? 0 : Math.round(i * spare / (cols - 1))
  const placed = new Map()
  const bottoms = Array(cols).fill(0)
  for (const c of [...categories].sort(byRank(statsOf))) {
    const col = bottoms.indexOf(Math.min(...bottoms))
    placed.set(c.id, { x: colX(col), y: bottoms[col] })
    bottoms[col] += groupHeight(statsOf(c.id)) + 16
  }
  return placed
}

// Items grouped by category, in board order: area by area, each area's categories in
// their own order; items with no (or an unknown) category last, under area null.
// Returns [{ area, top, items }], keeping each group's items in the order given.
export function groupByArea(items, areas, areaIdOf) {
  const byId = new Map(areas.map(a => [a.id, a]))
  const groups = new Map()
  for (const item of items) {
    const area = byId.get(areaIdOf(item))
    const key = area?.parent_id ? area.id : null
    if (!groups.has(key)) groups.set(key, { area: key ? area : null, top: key ? byId.get(area.parent_id) : null, items: [] })
    groups.get(key).items.push(item)
  }
  const rank = g => g.area ? [g.top?.sort_order ?? 0, g.area.sort_order ?? 0, g.area.id] : [Infinity, 0, 0]
  return [...groups.values()].sort((a, b) => {
    const [x, y] = [rank(a), rank(b)]
    return (x[0] - y[0]) || (x[1] - y[1]) || (x[2] - y[2]) || 0
  })
}

// A small, stable tilt per sticky so the board looks hand-placed.
export const tilt = id => ((id * 37) % 7 - 3) * 0.6

// People working on a category (assignees and step owners), most to-dos first.
export function peopleIn(todos) {
  const count = new Map()
  for (const t of todos) {
    const hands = new Map()
    if (t.assignee?.type === 'user') hands.set(t.assignee.id, t.assignee)
    for (const s of t.steps || []) if (s.assignee?.id && !hands.has(s.assignee.id)) hands.set(s.assignee.id, s.assignee)
    for (const [id, assignee] of hands) {
      const entry = count.get(id) || { assignee, n: 0 }
      entry.n += 1
      count.set(id, entry)
    }
  }
  return [...count.values()].sort((a, b) => b.n - a.n).map(e => e.assignee)
}
