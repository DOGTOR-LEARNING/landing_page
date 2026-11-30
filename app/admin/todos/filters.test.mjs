// Run: node --test app/admin/todos/filters.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { byUrgency, matchesFocus, matchesWho, openCounts, sumPoints, taipeiToday, weekRange } from './filters.mjs'

const TODAY = '2026-11-25' // a Wednesday
const todo = (id, extra = {}) => ({ id, status: 'todo', priority: 'normal', due_date: null, assignee: null, ...extra })

test('week runs Monday to Sunday', () => {
  assert.deepEqual(weekRange(TODAY), { start: '2026-11-23', end: '2026-11-29' })
  assert.deepEqual(weekRange('2026-11-29'), { start: '2026-11-23', end: '2026-11-29' })
  assert.deepEqual(weekRange('2026-11-30'), { start: '2026-11-30', end: '2026-12-06' })
})

test('today is the Taiwan date', () => {
  assert.equal(taipeiToday(Date.parse('2026-11-29T16:30:00Z')), '2026-11-30')
})

test('who filter picks one person, me, unassigned or Notion-only', () => {
  const mine = todo(1, { assignee: { type: 'user', id: 7, name: 'A' } })
  const ai = todo(2, { assignee: { type: 'agent', id: 7, name: 'PM' } })
  const ext = todo(3, { assignee: { type: 'external', id: null, name: 'Lin' } })
  const none = todo(4)
  assert.deepEqual([mine, ai, ext, none].filter(t => matchesWho(t, 'me', 7)).map(t => t.id), [1])
  assert.deepEqual([mine, ai, ext, none].filter(t => matchesWho(t, 'agent:7', 7)).map(t => t.id), [2])
  assert.deepEqual([mine, ai, ext, none].filter(t => matchesWho(t, 'external')).map(t => t.id), [3])
  assert.deepEqual([mine, ai, ext, none].filter(t => matchesWho(t, 'none')).map(t => t.id), [4])
  assert.equal([mine, ai, ext, none].filter(t => matchesWho(t, 'all')).length, 4)
})

test('this week covers due by Sunday, overdue and finished this week', () => {
  const items = [
    todo(1, { due_date: '2026-11-29' }),
    todo(2, { due_date: '2026-11-30' }),
    todo(3, { due_date: '2026-11-01' }),
    todo(4),
    todo(5, { status: 'doing', priority: 'high' }),
    todo(6, { status: 'done', completed_at: '2026-11-23T02:00:00Z' }),
    todo(7, { status: 'done', completed_at: '2026-11-22T02:00:00Z' }),
    todo(8, { status: 'cancelled', due_date: '2026-11-25' }),
  ]
  assert.deepEqual(items.filter(t => matchesFocus(t, 'week', TODAY)).map(t => t.id), [1, 3, 5, 6])
  assert.deepEqual(items.filter(t => matchesFocus(t, 'overdue', TODAY)).map(t => t.id), [3])
  assert.deepEqual(items.filter(t => matchesFocus(t, 'high', TODAY)).map(t => t.id), [5])
  assert.deepEqual(items.filter(t => matchesFocus(t, 'nodue', TODAY)).map(t => t.id), [4, 5])
})

test('urgent first: overdue, priority, due date', () => {
  const items = [
    todo(1, { due_date: '2026-12-10' }),
    todo(2, { priority: 'high' }),
    todo(3, { due_date: '2026-11-20' }),
    todo(4, { due_date: '2026-11-27' }),
    todo(5, { priority: 'low', due_date: '2026-11-26' }),
  ]
  assert.deepEqual(items.sort(byUrgency(TODAY)).map(t => t.id), [3, 2, 4, 1, 5])
})

test('open counts per assignee skip finished work', () => {
  const counts = openCounts([
    todo(1, { assignee: { type: 'user', id: 1 } }),
    todo(2, { assignee: { type: 'user', id: 1 }, status: 'done' }),
    todo(3),
  ])
  assert.deepEqual(counts, { 'user:1': 1, none: 1 })
})

test('points add up as hours, unestimated count as zero', () => {
  assert.equal(sumPoints([todo(1, { estimate_points: 3 }), todo(2), todo(3, { estimate_points: 10 })]), 13)
  assert.equal(sumPoints([]), 0)
})
