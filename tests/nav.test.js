import test from 'node:test'
import assert from 'node:assert/strict'
import { createNav } from '../src/game/nav.js'

const nav = createNav([{ x: 0, z: 0, w: 6, d: 4 }])
const sample = (from, path) => path.flatMap((b, i) => {
  const a = i ? path[i - 1] : from
  return Array.from({ length: 50 }, (_, k) => ({ x: a.x + ((b.x - a.x) * k) / 50, z: a.z + ((b.z - a.z) * k) / 50 }))
})

test('الطريق يلتف حول المبنى ولا يخترقه', () => {
  const from = { x: 0, z: 6 }, path = nav.findPath(from, { x: 0, z: -6 })
  assert.ok(path.length >= 2)
  assert.deepEqual(path.at(-1), { x: 0, z: -6 })
  assert.ok(sample(from, path).every((p) => !nav.blocked(p.x, p.z)))
})
test('الضغط داخل مبنى يوقفك خارجه', () => {
  const end = nav.findPath({ x: 0, z: 6 }, { x: 0, z: 0 }).at(-1)
  assert.equal(nav.blocked(end.x, end.z), false)
})
