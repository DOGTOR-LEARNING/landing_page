// Board filters: whose to-dos to show and which ones need attention first.
// Dates are YYYY-MM-DD in Taiwan time; a week runs Monday to Sunday.

export const FOCUS = [['all', '全部'], ['week', '本週'], ['overdue', '已逾期'], ['high', '高優先'], ['nodue', '未設期限']]
// One line under the tabs saying what each filter shows.
export const FOCUS_HINT = {
  week: '從開始日到期限有碰到本週的待辦、已逾期的、進行中的高優先，以及本週完成的事項。',
  overdue: '已經過了期限、還沒完成的待辦。',
  high: '優先度設為「高」、還沒完成的待辦。',
  nodue: '還沒設期限的待辦。沒填期限的待辦會自動設成開始日起 7 天，所以這裡通常是空的。',
}
const OPEN = new Set(['todo', 'doing'])
const PRIORITY_RANK = { high: 0, normal: 1, low: 2 }

export const taipeiToday = (now = Date.now()) => new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10)

function shift(day, days) {
  const d = new Date(`${day}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function weekRange(today) {
  const weekday = (new Date(`${today}T00:00:00Z`).getUTCDay() + 6) % 7 // Monday = 0
  return { start: shift(today, -weekday), end: shift(today, 6 - weekday) }
}

// The Taiwan date of a UTC timestamp.
export const taipeiDate = iso => iso ? new Date(Date.parse(iso) + 8 * 3600 * 1000).toISOString().slice(0, 10) : null

// Without dates a to-do counts as running a week.
export const DEFAULT_DAYS = 7

// The days a to-do covers. Start: its start date, else the day it was created. End: its
// due date, else the day it was finished, else 7 days after the start. A start after the
// end is pulled back to the end. guessedStart / guessedEnd say which end was filled in.
export function span(todo) {
  const from = todo.start_date || taipeiDate(todo.created_at)
  const end = todo.due_date || (todo.status === 'done' ? taipeiDate(todo.completed_at) : null) || (from ? shift(from, DEFAULT_DAYS) : null)
  if (!end) return null
  return { start: from && from <= end ? from : end, end, guessedStart: !todo.start_date, guessedEnd: !todo.due_date && todo.status !== 'done' }
}

// Whether a to-do's days (see span) overlap this week, Monday to Sunday.
export function touchesWeek(todo, today) {
  const s = span(todo)
  if (!s) return false
  const { start, end } = weekRange(today)
  return s.start <= end && s.end >= start
}

export function whoKey(todo) {
  const a = todo.assignee
  if (!a) return 'none'
  return a.type === 'external' ? 'external' : `${a.type}:${a.id}`
}

// Keys of everyone who owns the to-do: the owners of its parts too, not only the assignee.
export function whoKeys(todo) {
  const keys = new Set([whoKey(todo)])
  for (const s of todo.steps || []) if (s.assignee?.id) keys.add(`user:${s.assignee.id}`)
  if (keys.size > 1) keys.delete('none')
  return [...keys]
}

export function matchesWho(todo, who, myId) {
  if (!who || who === 'all') return true
  return whoKeys(todo).includes(who === 'me' ? `user:${myId}` : who)
}

export const isOverdue = (todo, today) => OPEN.has(todo.status) && !!todo.due_date && todo.due_date < today

export function matchesFocus(todo, focus, today) {
  if (!focus || focus === 'all') return true
  const { start, end } = weekRange(today)
  if (!OPEN.has(todo.status)) {
    // Finished work stays visible in the week view if it was finished this week.
    const done = (todo.completed_at || '').slice(0, 10)
    return focus === 'week' && todo.status === 'done' && done >= start && done <= end
  }
  if (focus === 'overdue') return isOverdue(todo, today)
  if (focus === 'high') return todo.priority === 'high'
  if (focus === 'nodue') return !todo.due_date
  // This week: its days touch this week, it is overdue, or it is high priority work in progress.
  return touchesWeek(todo, today) || isOverdue(todo, today) || (todo.status === 'doing' && todo.priority === 'high')
}

// Most urgent first: overdue, then priority, then nearest due date, newest last.
export function byUrgency(today) {
  return (a, b) => (isOverdue(b, today) - isOverdue(a, today))
    || (PRIORITY_RANK[a.priority] ?? 1) - (PRIORITY_RANK[b.priority] ?? 1)
    || (a.due_date ? 0 : 1) - (b.due_date ? 0 : 1)
    || (a.due_date || '').localeCompare(b.due_date || '')
    || b.id - a.id
}

// Estimated hours (one point is one hour) of the to-dos given.
export const sumPoints = todos => todos.reduce((total, t) => total + (t.estimate_points || 0), 0)

// Open to-do counts per assignee key, for the person picker.
export function openCounts(todos) {
  const counts = {}
  for (const t of todos) if (OPEN.has(t.status)) for (const key of whoKeys(t)) counts[key] = (counts[key] || 0) + 1
  return counts
}

// Which to-do a ?todo=<id> link should open now. `handled` is the id already opened for the
// current link, so reloads of the list do not reopen it; a link without an id clears it.
export function linkedTodo(raw, handled, todos) {
  const wanted = Number(raw) || null
  if (!wanted) return { open: null, handled: null }
  if (wanted === handled) return { open: null, handled }
  const found = todos.find(t => t.id === wanted)
  return found ? { open: found, handled: wanted } : { open: null, handled }
}
