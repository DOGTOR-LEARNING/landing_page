import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

// The data files are ESM with a .js extension in a package without
// "type": "module", so load them from source instead of importing by path.
const load = (name) =>
  import('data:text/javascript;base64,' + readFileSync(new URL(name, import.meta.url)).toString('base64'))
const { getAppDemo, GLOBAL_DEMO_SUBJECTS } = await load('./appDemo.js')
const { getParentDemo } = await load('./parentDemo.js')

const shape = (v) =>
  Array.isArray(v) ? v.map(shape)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
      : typeof v

test('both languages have the same structure', () => {
  assert.deepEqual(shape(getAppDemo('zh-TW')), shape(getAppDemo('en')))
  assert.deepEqual(shape(getParentDemo('zh-TW')), shape(getParentDemo('en')))
})

test('every subject has one question with four distinct options', () => {
  const zh = getAppDemo('zh-TW').subjects
  const en = getAppDemo('en').subjects
  for (const q of [...zh, ...en, ...GLOBAL_DEMO_SUBJECTS]) {
    assert.ok(existsSync(new URL('../public' + q.image, import.meta.url)), q.image)
    assert.equal(new Set(q.options).size, 4)
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4)
  }
  assert.deepEqual(zh.map((q) => q.answer), en.map((q) => q.answer))
})

test('the international demo has the same interface strings as the Taiwan one', () => {
  const { home } = JSON.parse(readFileSync(new URL('../lib/i18n/global/en.json', import.meta.url)))
  assert.deepEqual(Object.keys(home.demo).sort(), Object.keys(getAppDemo('en').ui).sort())
})

test('the mistake analysis adds up', () => {
  for (const locale of ['zh-TW', 'en']) {
    const [card] = getParentDemo(locale).reports.find((r) => r.id === 'mistakes').cards
    assert.equal(String(card.rows.reduce((n, r) => n + r.count, 0)), card.stats[0].value)
    assert.equal(String(new Set(card.rows.map((r) => r.subject)).size), card.stats[2].value)
  }
})

test('the weekly sample adds up', () => {
  const [week, bars] = getParentDemo('zh-TW').reports.find((r) => r.id === 'weekly').cards
  const levels = week.days.reduce((n, d) => n + d.levels, 0)
  assert.equal(String(levels), week.stats[0].value)
  assert.equal(levels, bars.rows.reduce((n, r) => n + r.levels, 0))
  assert.equal(`${week.days.filter((d) => d.levels).length}/7`, week.stats[1].value)
})
