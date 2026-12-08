// Run: node --test app/admin/todos/contributions.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { fillPoints } from './contributions.mjs'

test('one contributor with no points picked gets the estimate', () => {
  assert.deepEqual(fillPoints([{ user_id: 1, points: '' }], 4), [{ user_id: 1, points: 4 }])
  assert.deepEqual(fillPoints([{ user_id: 1, points: 6 }], 4), [{ user_id: 1, points: 6 }])
})

test('with several, one unpicked contributor gets what the estimate leaves', () => {
  assert.deepEqual(fillPoints([{ user_id: 1, points: 2 }, { user_id: 2, points: '' }], 5), [{ user_id: 1, points: 2 }, { user_id: 2, points: 3 }])
  assert.equal(fillPoints([{ user_id: 1, points: '' }, { user_id: 2, points: '' }], 5), null) // two unpicked
  assert.equal(fillPoints([{ user_id: 1, points: 5 }, { user_id: 2, points: '' }], 5), null) // nothing left
  assert.equal(fillPoints([{ user_id: 1, points: '' }], null), null) // no estimate
})
