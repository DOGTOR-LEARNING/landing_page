// Run: node --test app/admin/todos/whiteboard.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { BOARD_H, GROUP_W, byCategory, columns, isIdle, groupHeight, groupStats, hotCategories, layout, peopleIn, titleSize, toFraction } from './whiteboard.mjs'

const NOW = Date.parse('2026-12-07T04:00:00Z')
const AREAS = [
  { id: 1, parent_id: null, key: 'dogtor', sort_order: 0 },
  { id: 10, parent_id: 1, sort_order: 0 },
  { id: 11, parent_id: 1, sort_order: 1 },
  { id: 12, parent_id: 1, sort_order: 2 },
]
const todo = (id, extra = {}) => ({ id, status: 'todo', area_id: null, assignee: null, completed_at: null, ...extra })

test('to-dos go under their category; none or an unknown one is unclassified', () => {
  const groups = byCategory([todo(1, { area_id: 10 }), todo(2), todo(3, { area_id: 99 }), todo(4, { area_id: 1 })], AREAS)
  assert.deepEqual(groups.get(10).map(t => t.id), [1])
  // 1 is a top-level area: a to-do never sits there directly.
  assert.deepEqual(groups.get(null).map(t => t.id), [2, 3, 4])
})

test('heat counts work in progress double and only this week’s finished work', () => {
  const stats = groupStats([
    todo(1, { status: 'doing' }),
    todo(2, { status: 'done', completed_at: '2026-12-06T10:00:00Z' }),
    todo(3, { status: 'done', completed_at: '2026-11-20T10:00:00Z' }),
    todo(4),
  ], NOW)
  assert.equal(stats.heat, 3)
  assert.deepEqual([stats.doing.length, stats.todo.length, stats.done.length], [1, 1, 1])
})

test('title size grows with heat and stops at 26px', () => {
  assert.equal(titleSize(0), 15)
  assert.equal(titleSize(10), 26)
  assert.equal(titleSize(40), 26)
})

test('hot categories are the busiest ones with any heat, at most three', () => {
  const stats = new Map([[10, { heat: 2 }], [11, { heat: 5 }], [12, { heat: 0 }]])
  assert.deepEqual(hotCategories(AREAS, stats).map(a => a.id), [11, 10])
})

test('unplaced categories fill the shortest column, below placed ones', () => {
  const empty = { doing: [], todo: [], done: [] }
  const width = GROUP_W * 2 + 20 // room for two columns
  const cats = [
    { id: 10, board_x: 0, board_y: 0 },
    { id: 11, board_x: null, board_y: null },
    { id: 12, board_x: null, board_y: null },
  ]
  const pos = layout(cats, () => empty, width)
  assert.deepEqual(pos.get(10), { x: 0, y: 0 })
  assert.deepEqual(pos.get(11), { x: width - columns(width).groupW, y: 0 }) // the empty column
  assert.equal(pos.get(12).x, 0)
  assert.equal(pos.get(12).y, groupHeight(empty) + 16) // under the placed one
})

test('a narrow area stacks every category in one column', () => {
  const empty = { doing: [], todo: [], done: [] }
  const pos = layout([{ id: 1 }, { id: 2 }], () => empty, GROUP_W)
  assert.equal(pos.get(1).x, 0)
  assert.equal(pos.get(2).x, 0)
  assert.ok(pos.get(2).y > pos.get(1).y)
})

test('columns: as many as fit (up to two), sharing the width', () => {
  assert.deepEqual(columns(GROUP_W), { cols: 1, groupW: GROUP_W })
  assert.deepEqual(columns(400), { cols: 1, groupW: 400 })
  assert.deepEqual(columns(460), { cols: 2, groupW: 224 })
  assert.equal(columns(2000).cols, 2)
})

test('only a category with nothing open or finished this week is idle', () => {
  assert.ok(isIdle({ doing: [], todo: [], done: [] }))
  assert.ok(!isIdle({ doing: [], todo: [todo(1)], done: [] }))
  assert.ok(!isIdle({ doing: [], todo: [], done: [todo(1)] }))
})

test('a dropped position is stored as fractions and clamped to the area', () => {
  const width = GROUP_W + 100 // one column, 100px to spare
  assert.deepEqual(toFraction(0, (BOARD_H - 80) / 2, width), { board_x: 0, board_y: 0.5 })
  assert.deepEqual(toFraction(59, 0, 460), { board_x: 0.25, board_y: 0 }) // two columns of 224: 236 to spare
  assert.deepEqual(toFraction(-40, 99999, width), { board_x: 0, board_y: 1 })
})

test('stickies make a category taller, two to a row, at most four shown', () => {
  const stats = n => ({ doing: Array(n).fill(todo(0)), todo: [], done: [] })
  assert.ok(groupHeight(stats(2)) > groupHeight(stats(0)))
  assert.equal(groupHeight(stats(3)), groupHeight(stats(4)))
  assert.ok(groupHeight(stats(9)) > groupHeight(stats(4))) // the "+N more" line
})

test('people in a category are colleagues only, busiest first', () => {
  const a = { type: 'user', id: 1, name: 'A' }
  const b = { type: 'user', id: 2, name: 'B' }
  const people = peopleIn([todo(1, { assignee: b }), todo(2, { assignee: a }), todo(3, { assignee: b }), todo(4, { assignee: { type: 'agent', id: 9 } })])
  assert.deepEqual(people.map(p => p.id), [2, 1])
})
