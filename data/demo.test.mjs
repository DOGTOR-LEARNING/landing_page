import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

// The data files are ESM with a .js extension in a package without
// "type": "module", so load them from source instead of importing by path.
const load = (name) =>
  import('data:text/javascript;base64,' + readFileSync(new URL(name, import.meta.url)).toString('base64'))
const { getAppDemo, demoStars } = await load('./appDemo.js')
const { getParentDemo } = await load('./parentDemo.js')

const shape = (v) =>
  Array.isArray(v) ? v.map(shape)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
      : typeof v

test('both languages have the same structure', () => {
  assert.deepEqual(shape(getAppDemo('zh-TW')), shape(getAppDemo('en')))
  assert.deepEqual(shape(getParentDemo('zh-TW')), shape(getParentDemo('en')))
})

test('every question has four distinct options and matching answers in both languages', () => {
  const zh = getAppDemo('zh-TW').subjects
  const en = getAppDemo('en').subjects
  zh.forEach((subject, s) => {
    assert.ok(existsSync(new URL('../public' + subject.image, import.meta.url)), subject.image)
    subject.questions.forEach((q, i) => {
      assert.equal(new Set(q.options).size, 4)
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4)
      assert.equal(q.answer, en[s].questions[i].answer)
    })
  })
})

test('the weekly sample adds up', () => {
  const [week, bars] = getParentDemo('zh-TW').reports.find((r) => r.id === 'weekly').cards
  const levels = week.days.reduce((n, d) => n + d.levels, 0)
  assert.equal(String(levels), week.stats[0].value)
  assert.equal(levels, bars.rows.reduce((n, r) => n + r.levels, 0))
  assert.equal(`${week.days.filter((d) => d.levels).length}/7`, week.stats[1].value)
})

test('stars follow the share of right answers', () => {
  assert.deepEqual([0, 1, 2, 3].map((n) => demoStars(n, 3)), [0, 1, 2, 3])
})
