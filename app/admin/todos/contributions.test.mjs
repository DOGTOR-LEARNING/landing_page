// Run: node --test app/admin/todos/contributions.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { defaultContributors, fillPoints } from './contributions.mjs'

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

test('step owners are the default contributors', () => {
  const members = [{ id: 1 }, { id: 2 }, { id: 3 }]
  assert.deepEqual(defaultContributors({ assignee: { type: 'user', id: 2 }, steps: [{ assignee: { id: 3 } }, { assignee: null }, { assignee: { id: 2 } }, { assignee: { id: 3 } }] }, members), [3, 2])
  assert.deepEqual(defaultContributors({ assignee: { type: 'user', id: 1 } }, members), [1])
  assert.deepEqual(defaultContributors({ assignee: { type: 'agent', id: 1 } }, members), [])
  assert.deepEqual(defaultContributors({ steps: [{ assignee: { id: 9 } }] }, members), [])
})
