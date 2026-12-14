// Run: node --test app/admin/todos/contributions.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultContributors, fillPoints, filterMember, involves, median, pointsEach, pointsLimit, similarCases, words } from './contributions.mjs'

test('one contributor with no points picked gets the estimate', () => {
  assert.deepEqual(fillPoints([{ user_id: 1, points: '' }], 4), [{ user_id: 1, points: 4 }])
  assert.deepEqual(fillPoints([{ user_id: 1, points: 6 }], 4), [{ user_id: 1, points: 6 }])
})

test('with several, one unpicked contributor gets what the estimate leaves', () => {
  assert.deepEqual(fillPoints([{ user_id: 1, points: 2 }, { user_id: 2, points: '' }], 5), [{ user_id: 1, points: 2 }, { user_id: 2, points: 3 }])
  assert.deepEqual(fillPoints([{ user_id: 1, points: '' }, { user_id: 2, points: '' }], 5), [{ user_id: 1, points: 3 }, { user_id: 2, points: 2 }])
  assert.equal(fillPoints([{ user_id: 1, points: '' }, { user_id: 2, points: '' }], 1), null) // not 1 each
  assert.equal(fillPoints([{ user_id: 1, points: 5 }, { user_id: 2, points: '' }], 5), null) // nothing left
  assert.equal(fillPoints([{ user_id: 1, points: '' }], null), null) // no estimate
})

test('each part owner is listed with their own hours', () => {
  const members = [{ id: 1 }, { id: 2 }, { id: 3 }]
  const todo = { assignee: { type: 'user', id: 2 }, steps: [
    { assignee: { id: 3 }, estimate_points: 3 }, { assignee: null, estimate_points: 2 }, { assignee: { id: 2 }, estimate_points: 3 }, { assignee: { id: 3 }, estimate_points: 1 }] }
  assert.deepEqual(defaultContributors(todo, members), [{ user_id: 3, points: '', estimate: 4 }, { user_id: 2, points: '', estimate: 3 }])
  assert.deepEqual(defaultContributors({ steps: [{ assignee: { id: 1 } }] }, members), [{ user_id: 1, points: '' }])
  assert.deepEqual(defaultContributors({ assignee: { type: 'user', id: 1 } }, members), [{ user_id: 1, points: '' }])
  assert.deepEqual(defaultContributors({ assignee: { type: 'agent', id: 1 } }, members), [])
  assert.deepEqual(defaultContributors({ steps: [{ assignee: { id: 9 }, estimate_points: 2 }] }, members), [])
})

test('unpicked people get their own estimate first', () => {
  assert.deepEqual(fillPoints([{ user_id: 1, points: '', estimate: 3 }, { user_id: 2, points: '', estimate: 3 }], 6).map(r => r.points), [3, 3])
  assert.deepEqual(fillPoints([{ user_id: 1, points: 5, estimate: 3 }, { user_id: 2, points: '', estimate: 3 }], 6).map(r => r.points), [5, 3])
  assert.deepEqual(fillPoints([{ user_id: 1, points: '', estimate: 2 }, { user_id: 2, points: '' }], 5).map(r => r.points), [2, 3])
})

test('several owners can give up to 10 points each', () => {
  assert.equal(pointsLimit({}), 10)
  assert.equal(pointsLimit({ steps: [{ assignee: { id: 1 } }, { assignee: { id: 2 } }, { assignee: { id: 1 } }] }), 20)
})

test('the who filter picks one member or everyone', () => {
  assert.equal(filterMember('me', 7), 7)
  assert.equal(filterMember('user:12', 7), 12)
  assert.equal(filterMember('all', 7), null)
  assert.equal(filterMember('agent:3', 7), null)
  const task = { todo: { assignee: { type: 'user', id: 1 }, steps: [{ assignee: { id: 2 } }] }, review: { allocations: [{ user_id: 3, points: 2 }] } }
  assert.ok(involves(task, 1) && involves(task, 2) && involves(task, 3) && involves(task, null))
  assert.ok(!involves(task, 4))
  assert.ok(!involves({ todo: { assignee: { type: 'agent', id: 4 } } }, 4))
})

test('past tasks sharing rare words come first', () => {
  assert.deepEqual([...words('短影音剪輯 IG v2')], ['短影', '影音', '音剪', '剪輯', 'ig', 'v2'])
  const past = [
    { todo: { id: 1, title: '剪輯 YouTube 介紹影片', area_id: 9 }, review: { allocations: [{ user_id: 1, points: 6 }] }, completed_at: '2026-11-02' },
    { todo: { id: 2, title: '調整首頁文案', area_id: 9 }, review: { allocations: [{ user_id: 1, points: 2 }] }, completed_at: '2026-11-03' },
    { todo: { id: 3, title: '調整登入頁', area_id: 4 }, review: { allocations: [{ user_id: 2, points: 3 }] }, completed_at: '2026-11-04' },
    { todo: { id: 4, title: '短影音腳本', area_id: 4 }, review: { allocations: [{ user_id: 2, points: 4 }] }, completed_at: '2026-11-05' },
    { todo: { id: 5, title: '短影音剪輯', area_id: 9 }, review: null, completed_at: '2026-11-06' }, // not scored yet
    { todo: { id: 6, title: '後端 API', area_id: 2 }, review: { allocations: [] }, completed_at: '2026-11-07' },
  ]
  const found = similarCases({ id: 99, title: '短影音剪輯', area_id: 9 }, past)
  assert.deepEqual(found.map(task => task.todo.id), [4, 1, 2]) // 2 only shares the category
  assert.ok(found[0].shared.includes('短影'))
  assert.ok(!similarCases({ id: 1, title: '剪輯 YouTube 介紹影片' }, past).some(task => task.todo.id === 1))
})

test('points each and median', () => {
  assert.equal(pointsEach({ allocations: [{ points: 4 }, { points: 2 }] }), 3)
  assert.equal(pointsEach({ allocations: [] }), 0)
  assert.equal(median([5, 1, 3]), 3)
  assert.equal(median([4, 1, 3, 2]), 2.5)
  assert.equal(median([]), null)
})
