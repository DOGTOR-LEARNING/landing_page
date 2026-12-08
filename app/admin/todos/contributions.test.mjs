// Run: node --test app/admin/todos/contributions.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultContributors, fillPoints, pointsLimit } from './contributions.mjs'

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
