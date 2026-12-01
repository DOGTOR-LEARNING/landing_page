// Board filters: whose to-dos to show and which ones need attention first.
// Dates are YYYY-MM-DD in Taiwan time; a week runs Monday to Sunday.

export const FOCUS = [['all', '全部'], ['week', '本週到期'], ['overdue', '已逾期'], ['high', '高優先'], ['nodue', '未設期限']]
// One line under the tabs saying what each filter shows.
export const FOCUS_HINT = {
  week: '期限在本週日以前（含已逾期）的待辦、進行中的高優先，以及本週完成的事項。',
  overdue: '已經過了期限、還沒完成的待辦。',
  high: '優先度設為「高」、還沒完成的待辦。',
  nodue: '還沒設期限的待辦。設了期限，才會出現在「本週到期」和提醒裡。',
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

export function whoKey(todo) {
  const a = todo.assignee
  if (!a) return 'none'
  return a.type === 'external' ? 'external' : `${a.type}:${a.id}`
}

export function matchesWho(todo, who, myId) {
  if (!who || who === 'all') return true
  if (who === 'me') return whoKey(todo) === `user:${myId}`
  return whoKey(todo) === who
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
  // This week: due by Sunday (overdue included), or high priority work already in progress.
  return (!!todo.due_date && todo.due_date <= end) || (todo.status === 'doing' && todo.priority === 'high')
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
  for (const t of todos) if (OPEN.has(t.status)) counts[whoKey(t)] = (counts[whoKey(t)] || 0) + 1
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
