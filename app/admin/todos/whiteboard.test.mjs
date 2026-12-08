// Run: node --test app/admin/todos/whiteboard.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { GROUP_W, byCategory, groupByArea, columns, isIdle, groupHeight, groupStats, hotCategories, layout, peopleIn, titleSize } from './whiteboard.mjs'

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
  const stats = new Map([[10, { heat: 2, rank: 2 }], [11, { heat: 5, rank: 5 }], [12, { heat: 0, rank: 4 }]])
  assert.deepEqual(hotCategories(AREAS, stats).map(a => a.id), [11, 10])
})

test('categories are laid out by rank: the most important and busiest on top', () => {
  const stats = new Map([[10, { doing: [], todo: [], done: [], rank: 0 }], [11, { doing: [], todo: [], done: [], rank: 6 }], [12, { doing: [], todo: [], done: [], rank: 2 }]])
  const width = GROUP_W * 2 + 20 // room for two columns
  const pos = layout([{ id: 10, sort_order: 0 }, { id: 11, sort_order: 1 }, { id: 12, sort_order: 2 }], id => stats.get(id), width)
  assert.deepEqual(pos.get(11), { x: 0, y: 0 })
  assert.deepEqual(pos.get(12), { x: width - columns(width).groupW, y: 0 })
  assert.equal(pos.get(10).y, groupHeight(stats.get(11)) + 16) // the quietest goes last
})

test('rank adds two per open high-priority to-do; stickies list the important ones first', () => {
  const stats = groupStats([
    todo(1, { status: 'doing', priority: 'normal', due_date: '2026-12-08' }),
    todo(2, { status: 'doing', priority: 'high' }),
    todo(3, { priority: 'high' }),
    todo(4, { status: 'doing', priority: 'normal', due_date: '2026-12-01' }),
  ], NOW)
  assert.equal(stats.rank, 3 * 2 + 2 * 2)
  assert.deepEqual(stats.doing.map(t => t.id), [2, 4, 1])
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

test('stickies make a category taller, two to a row, at most four shown', () => {
  const stats = n => ({ doing: [], todo: [], done: [], week: Array(n).fill(todo(0)) })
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

test('stickies are the open to-dos of this week: dated into it, undated and recent, or overdue', () => {
  const today = '2026-12-07' // week 12/7 – 12/13
  const base = { created_at: '2026-11-01T02:00:00Z', start_date: null, due_date: null, priority: 'normal' }
  const stats = groupStats([
    todo(1, { ...base, start_date: '2026-12-08', due_date: '2026-12-30' }), // moved into this week
    todo(2, { ...base, created_at: '2026-12-05T02:00:00Z' }), // no dates: 12/5 – 12/12
    todo(3, { ...base, due_date: '2026-12-01' }), // overdue
    todo(4, { ...base, status: 'doing', start_date: '2026-12-20', due_date: '2026-12-30' }), // later
    todo(5, { ...base, status: 'doing', due_date: '2026-12-10' }),
  ], NOW, today)
  assert.deepEqual(stats.week.map(t => t.id), [5, 3, 1, 2]) // in progress first, then by due date
})

test('groupByArea: areas in order, categories in order, unclassified last', () => {
  const areas = [
    { id: 1, parent_id: null, sort_order: 1 }, { id: 2, parent_id: null, sort_order: 0 },
    { id: 10, parent_id: 1, sort_order: 0 }, { id: 20, parent_id: 2, sort_order: 1 }, { id: 21, parent_id: 2, sort_order: 0 },
  ]
  const items = [{ id: 'a', area: 10 }, { id: 'b', area: null }, { id: 'c', area: 20 }, { id: 'd', area: 21 }, { id: 'e', area: 20 }, { id: 'f', area: 1 }]
  const groups = groupByArea(items, areas, i => i.area)
  assert.deepEqual(groups.map(g => [g.area?.id ?? null, g.items.map(i => i.id)]), [[21, ['d']], [20, ['c', 'e']], [10, ['a']], [null, ['b', 'f']]])
  assert.equal(groups[0].top.id, 2)
})
