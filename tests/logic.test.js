import test from 'node:test'
import assert from 'node:assert/strict'
import * as L from '../src/game/logic.js'

test('الساعة تبدأ 07:45 وتتقدم', () => {
  assert.equal(L.formatClock(L.gameMinutes(0)), '07:45')
  assert.equal(L.formatClock(L.gameMinutes(30 * L.MS_PER_MINUTE)), '08:15')
})
test('الوصول في الوقت أفضل بكثير من التأخر', () => {
  const day = { gotSeat: false, wallet: 100, tea: 0 }
  assert.ok(L.dayScore({ ...day, arrived: L.CLASS_TIME }) > L.dayScore({ ...day, arrived: L.CLASS_TIME + 1 }) + 200)
})
test('النقاط لا تتجاوز حد قاعدة البيانات', () => {
  assert.equal(L.dayScore({ arrived: L.DAY_START, gotSeat: true, wallet: 5000, tea: 300 }), 2000)
})
test('المفاوضة: عرض منخفض جداً يغضب البائع في النهاية', () => {
  let s = { ask: 400, floor: 250, patience: 3 }
  for (let i = 0; i < 3; i++) s = L.haggle(s, 100)
  assert.deepEqual([s.done, s.price, s.angry], [true, 400, true])
})
test('المفاوضة: عرض معقول يُنزل السعر ثم يُقبل', () => {
  const s = L.haggle({ ask: 1000, floor: 500, patience: 3 }, 600)
  assert.equal(s.ask, 800)
  assert.equal(L.haggle(s, 700).price, 700)
})
test('الحي الممتلئ ينقل اللاعب إلى التالي', () => {
  assert.equal(L.pickRoom({}), 1)
  assert.equal(L.pickRoom({ 1: 15, 2: 3 }), 2)
})
