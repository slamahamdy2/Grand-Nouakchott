// طريق المشي: شبكة + A* حتى لا يخترق أحد جداراً أو شيئاً
export const BOUNDS = { minX: -57, maxX: 57, minZ: -19, maxZ: 49 }
const CELL = 0.5
const PAD = 0.3 // نصف عرض الإنسان

export function createNav(solids) {
  const cols = Math.ceil((BOUNDS.maxX - BOUNDS.minX) / CELL) + 1
  const rows = Math.ceil((BOUNDS.maxZ - BOUNDS.minZ) / CELL) + 1
  // نوزع الأجسام على مربعات حتى يكون الفحص سريعاً
  const BUCKET = 4, buckets = new Map()
  const key = (i, j) => i * 1000 + j
  for (const s of solids)
    for (let i = Math.floor((s.x - s.w / 2 - PAD) / BUCKET); i <= Math.floor((s.x + s.w / 2 + PAD) / BUCKET); i++)
      for (let j = Math.floor((s.z - s.d / 2 - PAD) / BUCKET); j <= Math.floor((s.z + s.d / 2 + PAD) / BUCKET); j++)
        (buckets.get(key(i, j)) ?? buckets.set(key(i, j), []).get(key(i, j))).push(s)
  const blocked = (x, z) =>
    x < BOUNDS.minX || x > BOUNDS.maxX || z < BOUNDS.minZ || z > BOUNDS.maxZ ||
    (buckets.get(key(Math.floor(x / BUCKET), Math.floor(z / BUCKET))) ?? []).some((s) => Math.abs(x - s.x) < s.w / 2 + PAD && Math.abs(z - s.z) < s.d / 2 + PAD)

  const grid = new Uint8Array(cols * rows)
  // نرسم كل جسم على الشبكة مرة واحدة
  for (const s of solids) {
    const c1 = Math.max(0, Math.ceil((s.x - s.w / 2 - PAD - BOUNDS.minX) / CELL)), c2 = Math.min(cols - 1, Math.floor((s.x + s.w / 2 + PAD - BOUNDS.minX) / CELL))
    const r1 = Math.max(0, Math.ceil((s.z - s.d / 2 - PAD - BOUNDS.minZ) / CELL)), r2 = Math.min(rows - 1, Math.floor((s.z + s.d / 2 + PAD - BOUNDS.minZ) / CELL))
    for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) grid[r * cols + c] = 1
  }
  const point = (i) => ({ x: BOUNDS.minX + (i % cols) * CELL, z: BOUNDS.minZ + Math.floor(i / cols) * CELL })
  const index = (p) => {
    const c = Math.max(0, Math.min(cols - 1, Math.round((p.x - BOUNDS.minX) / CELL)))
    const r = Math.max(0, Math.min(rows - 1, Math.round((p.z - BOUNDS.minZ) / CELL)))
    return r * cols + c
  }
  const nearestFree = (i) => {
    const seen = new Set([i]), queue = [i]
    while (queue.length) {
      const k = queue.shift()
      if (!grid[k]) return k
      for (const n of [k - 1, k + 1, k - cols, k + cols]) if (n >= 0 && n < grid.length && !seen.has(n)) { seen.add(n); queue.push(n) }
    }
    return i
  }
  const clear = (a, b) => {
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.06)
    for (let s = 1; s <= steps; s++) if (blocked(a.x + ((b.x - a.x) * s) / steps, a.z + ((b.z - a.z) * s) / steps)) return false
    return true
  }

  function findPath(from, to) {
    const goalPoint = blocked(to.x, to.z) ? null : { x: to.x, z: to.z }
    if (goalPoint && clear(from, goalPoint)) return [goalPoint]
    const start = nearestFree(index(from)), goal = nearestFree(index(to))
    const cost = new Map([[start, 0]]), parent = new Map(), done = new Set()
    const open = [[0, start]]
    const push = (item) => {
      let i = open.push(item) - 1
      while (i && open[(i - 1) >> 1][0] > item[0]) { open[i] = open[(i - 1) >> 1]; i = (i - 1) >> 1 }
      open[i] = item
    }
    const pop = () => {
      const top = open[0], last = open.pop()
      if (open.length) {
        let i = 0
        for (let k = 1; k < open.length; k = i * 2 + 1) {
          if (k + 1 < open.length && open[k + 1][0] < open[k][0]) k++
          if (open[k][0] >= last[0]) break
          open[i] = open[k]; i = k
        }
        open[i] = last
      }
      return top
    }
    const h = (i) => Math.hypot((i % cols) - (goal % cols), Math.floor(i / cols) - Math.floor(goal / cols))
    while (open.length) {
      const [, cur] = pop()
      if (cur === goal) break
      if (done.has(cur)) continue
      done.add(cur)
      const c = cur % cols, r = Math.floor(cur / cols)
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nc = c + dc, nr = r + dr
        if (nc < 0 || nc >= cols || nr < 0 || nr >= rows) continue
        const n = nr * cols + nc
        // لا نقص الزوايا
        if (grid[n] || (dc && dr && (grid[r * cols + nc] || grid[nr * cols + c]))) continue
        const g = cost.get(cur) + (dc && dr ? 1.414 : 1)
        if (g < (cost.get(n) ?? Infinity)) { cost.set(n, g); parent.set(n, cur); push([g + h(n), n]) }
      }
    }
    if (goal !== start && !parent.has(goal)) return []
    const cells = []
    for (let i = goal; i !== start; i = parent.get(i)) cells.unshift(point(i))
    if (goalPoint && cells.length) cells[cells.length - 1] = goalPoint
    // نختصر النقاط التي يمكن المشي إليها مباشرة
    const path = []
    let at = from
    for (let i = 0; i < cells.length; ) {
      let j = cells.length - 1
      while (j > i && !clear(at, cells[j])) j--
      path.push((at = cells[j]))
      i = j + 1
    }
    return path
  }

  return { findPath, blocked }
}
