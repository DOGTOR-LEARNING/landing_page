// Run: node --test app/admin/todos/timeline.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { bar, dueText, kind, lanes, place, range, taipeiDate } from './timeline.mjs'

const TODAY = '2026-12-02' // a Wednesday
const todo = (id, extra = {}) => ({ id, status: 'todo', due_date: null, start_date: null, created_at: '2026-11-20T02:00:00Z', assignee: null, ...extra })

test('range starts two weeks before this week', () => {
  assert.deepEqual(range(TODAY, 4), { start: '2026-11-16', days: 28, end: '2026-12-13' })
  assert.equal(range(TODAY, 4, 1).start, '2026-11-23')
})

test('taipei date of a timestamp', () => {
  assert.equal(taipeiDate('2026-11-30T17:00:00Z'), '2026-12-01')
})

test('a bar runs from the start date, or the creation day, to the due date', () => {
  assert.deepEqual(bar(todo(1, { start_date: '2026-12-01', due_date: '2026-12-05' })), { start: '2026-12-01', end: '2026-12-05', guessedStart: false, guessedEnd: false })
  assert.deepEqual(bar(todo(2, { due_date: '2026-12-05' })), { start: '2026-11-20', end: '2026-12-05', guessedStart: true, guessedEnd: false })
  // Created after its due date: a one-day bar on the due date.
  assert.deepEqual(bar(todo(3, { due_date: '2026-11-10' })), { start: '2026-11-10', end: '2026-11-10', guessedStart: true, guessedEnd: false })
  // No dates: 7 days from the creation day (or the start date).
  assert.deepEqual(bar(todo(4)), { start: '2026-11-20', end: '2026-11-27', guessedStart: true, guessedEnd: true })
  assert.deepEqual(bar(todo(6, { start_date: '2026-12-03' })), { start: '2026-12-03', end: '2026-12-10', guessedStart: false, guessedEnd: true })
  assert.equal(bar(todo(5, { status: 'done', completed_at: '2026-11-25T03:00:00Z' })).end, '2026-11-25')
})

test('bars are clipped to the range', () => {
  const r = range(TODAY, 4, 1) // 11/23 – 12/20
  assert.deepEqual(place({ start: '2026-11-25', end: '2026-11-27' }, r), { left: 2, span: 3, cutLeft: false, cutRight: false })
  assert.deepEqual(place({ start: '2026-11-01', end: '2026-11-24' }, r), { left: 0, span: 2, cutLeft: true, cutRight: false })
  assert.deepEqual(place({ start: '2026-12-19', end: '2027-01-10' }, r), { left: 26, span: 2, cutLeft: false, cutRight: true })
  assert.equal(place({ start: '2026-10-01', end: '2026-11-22' }, r), null)
  assert.equal(place({ start: '2026-12-21', end: '2026-12-25' }, r), null)
})

test('one lane per person, unassigned last, bars by deadline', () => {
  const amy = { type: 'user', id: 1, name: 'Amy' }
  const items = [
    todo(1, { due_date: '2026-12-09', start_date: '2026-12-03', assignee: amy }),
    todo(2, { due_date: '2026-12-04' }),
    todo(3, { due_date: '2026-12-05', start_date: '2026-12-01', assignee: amy }),
    todo(4, { assignee: amy }),
  ]
  const result = lanes(items, t => t.assignee?.name || '未指派', TODAY)
  assert.deepEqual(result.map(l => [l.name, l.items.map(i => i.todo.id)]), [['Amy', [4, 3, 1]], ['未指派', [2]]]) // 4 has no dates: 11/20 – 11/27
})

test('overdue and in-progress bars come before to-dos, done bars last', () => {
  const items = [
    todo(1, { status: 'done', due_date: '2026-12-01', completed_at: '2026-11-30T03:00:00Z' }),
    todo(2, { due_date: '2026-12-10' }),
    todo(3, { status: 'doing', due_date: '2026-12-20' }),
    todo(4, { due_date: '2026-12-01' }),
    todo(5, { due_date: '2026-12-05' }),
  ]
  const [lane] = lanes(items, () => '未指派', TODAY)
  assert.deepEqual(lane.items.map(i => [i.todo.id, i.kind]), [[4, 'late'], [3, 'doing'], [5, 'todo'], [2, 'todo'], [1, 'done']])
})

test('the deadline in words', () => {
  const words = t => dueText(t, bar(t), TODAY)
  assert.equal(words(todo(1, { due_date: '2026-12-05' })), '還剩 3 天')
  assert.equal(words(todo(2, { due_date: TODAY })), '今天到期')
  assert.equal(words(todo(3, { status: 'doing', due_date: '2026-11-29' })), '逾期 3 天')
  assert.equal(words(todo(4, { status: 'done', due_date: '2026-11-25', completed_at: '2026-11-27T03:00:00Z' })), '完成 11/27（晚 2 天）')
  assert.equal(kind(todo(5, { status: 'done', due_date: '2026-11-01' }), TODAY), 'done')
})
