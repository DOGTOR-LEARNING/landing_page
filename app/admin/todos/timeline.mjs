// Timeline view: a bar from each to-do's start date to its due date, one lane per assignee.
// Dates are YYYY-MM-DD in Taiwan time.
import { weekRange, whoKey } from './filters.mjs'

const DAY = 86400000
export const SPANS = [[4, '4 週'], [8, '8 週'], [13, '3 個月']]

export const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
export const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / DAY)
// The Taiwan date of a UTC timestamp.
export const taipeiDate = iso => iso ? new Date(Date.parse(iso) + 8 * 3600 * 1000).toISOString().slice(0, 10) : null

// `weeks` weeks starting two weeks before this week's Monday, moved by `offset` weeks.
export function range(today, weeks, offset = 0) {
  const start = addDays(weekRange(today).start, (offset - 2) * 7)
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

// What a bar shows: overdue beats the status, so a late to-do stands out whatever its state.
export const KINDS = [['late', '逾期'], ['doing', '進行中'], ['todo', '待辦'], ['done', '完成']]
const RANK = Object.fromEntries(KINDS.map(([k], i) => [k, i]))
export const kind = (todo, today) =>
  todo.status !== 'done' && todo.due_date && todo.due_date < today ? 'late' : todo.status === 'done' ? 'done' : todo.status === 'doing' ? 'doing' : 'todo'

// How far the deadline is, in words: "還剩 3 天", "今天到期", "逾期 2 天", "完成 12/1".
export function dueText(todo, b, today) {
  if (todo.status === 'done') {
    const done = taipeiDate(todo.completed_at) || b.end
    return todo.due_date && done > todo.due_date ? `完成 ${md(done)}（晚 ${daysBetween(todo.due_date, done)} 天）` : `完成 ${md(done)}`
  }
  const left = daysBetween(today, b.end)
  return left > 0 ? `還剩 ${left} 天` : left === 0 ? '今天到期' : `逾期 ${-left} 天`
}
export const md = day => `${Number(day.slice(5, 7))}/${Number(day.slice(8))}`

// One lane per assignee (people by name, unassigned last). Inside a lane: overdue, in progress,
// to do, then done; each by deadline.
export function lanes(todos, name, today) {
  const groups = new Map()
  for (const t of todos) {
    const b = bar(t)
    if (!b) continue
    const key = whoKey(t)
    if (!groups.has(key)) groups.set(key, { key, name: name(t), items: [] })
    groups.get(key).items.push({ todo: t, bar: b, kind: kind(t, today) })
  }
  const order = key => key === 'none' ? 2 : key === 'external' ? 1 : 0
  const byUrgency = (a, b) => RANK[a.kind] - RANK[b.kind] || a.bar.end.localeCompare(b.bar.end) || a.bar.start.localeCompare(b.bar.start) || a.todo.id - b.todo.id
  return [...groups.values()]
    .map(g => ({ ...g, items: g.items.sort(byUrgency) }))
    .sort((a, b) => order(a.key) - order(b.key) || a.name.localeCompare(b.name, 'zh-Hant'))
}
