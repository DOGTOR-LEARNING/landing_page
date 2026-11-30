// Run: node --test app/admin/todos/timeline.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { bar, lanes, place, range, taipeiDate } from './timeline.mjs'

const TODAY = '2026-12-02' // a Wednesday
const todo = (id, extra = {}) => ({ id, status: 'todo', due_date: null, start_date: null, created_at: '2026-11-20T02:00:00Z', assignee: null, ...extra })

test('range starts the Monday before this week', () => {
  assert.deepEqual(range(TODAY, 4), { start: '2026-11-23', days: 28, end: '2026-12-20' })
  assert.equal(range(TODAY, 4, 1).start, '2026-11-30')
})

test('taipei date of a timestamp', () => {
  assert.equal(taipeiDate('2026-11-30T17:00:00Z'), '2026-12-01')
})

test('a bar runs from the start date, or the creation day, to the due date', () => {
  assert.deepEqual(bar(todo(1, { start_date: '2026-12-01', due_date: '2026-12-05' })), { start: '2026-12-01', end: '2026-12-05', guessedStart: false })
  assert.deepEqual(bar(todo(2, { due_date: '2026-12-05' })), { start: '2026-11-20', end: '2026-12-05', guessedStart: true })
  // Created after its due date: a one-day bar on the due date.
  assert.deepEqual(bar(todo(3, { due_date: '2026-11-10' })), { start: '2026-11-10', end: '2026-11-10', guessedStart: true })
  assert.equal(bar(todo(4)), null)
  assert.equal(bar(todo(5, { status: 'done', completed_at: '2026-11-25T03:00:00Z' })).end, '2026-11-25')
})

test('bars are clipped to the range', () => {
  const r = range(TODAY, 4)
  assert.deepEqual(place({ start: '2026-11-25', end: '2026-11-27' }, r), { left: 2, span: 3, cutLeft: false, cutRight: false })
  assert.deepEqual(place({ start: '2026-11-01', end: '2026-11-24' }, r), { left: 0, span: 2, cutLeft: true, cutRight: false })
  assert.deepEqual(place({ start: '2026-12-19', end: '2027-01-10' }, r), { left: 26, span: 2, cutLeft: false, cutRight: true })
  assert.equal(place({ start: '2026-10-01', end: '2026-11-22' }, r), null)
  assert.equal(place({ start: '2026-12-21', end: '2026-12-25' }, r), null)
})

test('one lane per person, unassigned last, bars by start', () => {
  const amy = { type: 'user', id: 1, name: 'Amy' }
  const items = [
    todo(1, { due_date: '2026-12-09', start_date: '2026-12-03', assignee: amy }),
    todo(2, { due_date: '2026-12-04' }),
    todo(3, { due_date: '2026-12-05', start_date: '2026-12-01', assignee: amy }),
    todo(4, { assignee: amy }),
  ]
  const result = lanes(items, t => t.assignee?.name || '未指派')
  assert.deepEqual(result.map(l => [l.name, l.items.map(i => i.todo.id)]), [['Amy', [3, 1]], ['未指派', [2]]])
})
