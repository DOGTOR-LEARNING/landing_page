import test from 'node:test'
import assert from 'node:assert/strict'
import { currentStep, ownsTodo, partsPoints, pointsByOwner, stepOwners, stepProgress } from './steps.mjs'

const steps = [
  { id: 1, title: '填申請', status: 'done', assignee: { id: 2, name: 'Bowen' } },
  { id: 2, title: '蓋章寄出', status: 'todo', assignee: { id: 1, name: 'Pierre' } },
  { id: 3, title: '追蹤', status: 'todo', assignee: { id: 2, name: 'Bowen' } },
]

test('progress counts done steps', () => {
  assert.equal(stepProgress(steps), '1/3')
  assert.equal(stepProgress([]), '0/0')
})

test('owners once each, in step order', () => {
  assert.deepEqual(stepOwners(steps).map(p => p.id), [2, 1])
})

test('current step is the first not done', () => {
  assert.equal(currentStep(steps).id, 2)
  assert.equal(currentStep(steps.map(s => ({ ...s, status: 'done' }))), null)
  assert.equal(currentStep(undefined), null)
})

test('hours per owner and in all', () => {
  const parts = [{ assignee: { id: 1 }, estimate_points: 3 }, { assignee: { id: 2 }, estimate_points: 3 }, { assignee: { id: 1 }, estimate_points: 1 }, { assignee: null, estimate_points: 2 }]
  assert.equal(partsPoints(parts), 9)
  assert.deepEqual(pointsByOwner(parts), { 1: 4, 2: 3 })
  assert.equal(partsPoints([]), 0)
})

test('a part owner owns the to-do', () => {
  assert.equal(ownsTodo({ assignee: { type: 'user', id: 1 }, steps }, 2), true)
  assert.equal(ownsTodo({ assignee: { type: 'user', id: 1 }, steps: [] }, 1), true)
  assert.equal(ownsTodo({ assignee: { type: 'user', id: 1 }, steps: [] }, 2), false)
})
