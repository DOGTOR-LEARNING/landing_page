// Timeline view: a bar from each to-do's start date to its due date, one lane per assignee.
// Dates are YYYY-MM-DD in Taiwan time.
import { weekRange, whoKey } from './filters.mjs'

const DAY = 86400000
export const SPANS = [[4, '4 週'], [8, '8 週'], [13, '3 個月']]

export const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY)
// The Taiwan date of a UTC timestamp.
export const taipeiDate = iso => iso ? new Date(Date.parse(iso) + 8 * 3600 * 1000).toISOString().slice(0, 10) : null

// `weeks` weeks starting the Monday before this week, moved by `offset` weeks.
export function range(today, weeks, offset = 0) {
  const start = addDays(weekRange(today).start, (offset - 1) * 7)
  return { start, days: weeks * 7, end: addDays(start, weeks * 7 - 1) }
}

// Start and end of a to-do's bar, or null when it has no end yet (no due date and not done).
export function bar(todo) {
  const end = todo.due_date || (todo.status === 'done' ? taipeiDate(todo.completed_at) : null)
  if (!end) return null
  const created = taipeiDate(todo.created_at)
  const start = todo.start_date || (created && created < end ? created : end)
  return { start, end, guessedStart: !todo.start_date }
}

// Where a bar sits in the range, in days from its start; null when it is outside.
export function place(b, r) {
  const from = daysBetween(r.start, b.start)
  const to = daysBetween(r.start, b.end)
  if (to < 0 || from >= r.days) return null
  const left = Math.max(from, 0)
  return { left, span: Math.min(to, r.days - 1) - left + 1, cutLeft: from < 0, cutRight: to >= r.days }
}

// One lane per assignee (people by name, unassigned last), bars ordered by start then end.
export function lanes(todos, name) {
  const groups = new Map()
  for (const t of todos) {
    const b = bar(t)
    if (!b) continue
    const key = whoKey(t)
    if (!groups.has(key)) groups.set(key, { key, name: name(t), items: [] })
    groups.get(key).items.push({ todo: t, bar: b })
  }
  const order = key => key === 'none' ? 2 : key === 'external' ? 1 : 0
  return [...groups.values()]
    .map(g => ({ ...g, items: g.items.sort((a, b) => a.bar.start.localeCompare(b.bar.start) || a.bar.end.localeCompare(b.bar.end) || a.todo.id - b.todo.id) }))
    .sort((a, b) => order(a.key) - order(b.key) || a.name.localeCompare(b.name, 'zh-Hant'))
}
