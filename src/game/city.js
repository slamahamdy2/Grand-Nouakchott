// أحياء المدينة وحياتها: مدارس، بنوك، بقالات، مجمعات، باعة، مارة، سيارات وعربات
import * as THREE from 'three'
import { box, cyl, mesh, flat, wall, board, house, solid, door, bake } from './kit.js'
import { brand } from './textures.js'
import { createPerson, createChild, stepTowards, MAN_COLORS, WOMAN_COLORS } from './people.js'

let seed = 11
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = (list) => list[Math.floor(rnd() * list.length)]
const between = (a, b) => a + rnd() * (b - a)

/* ---------- المباني ---------- */
function school(scene, x, z, name, color) {
  const g = house(scene, x, z, 10, 3, 5, color, { floors: 2, door: '#5a4634' })
  board(g, name, 'مدرسة حرة', 4.4, 0, 2.9, 2.58, { accent: color })
  for (const sx of [-3.4, -2.2, 2.2, 3.4]) box(g, 0.7, 0.8, 0.06, flat('#2b3844', { roughness: 0.25 }), sx, 1.4, 2.53)
}

// لوحة بصورة مرسومة
function plate(g, kind, w, h, x, y, z) {
  const p = mesh(g, new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: brand(kind), toneMapped: false }), x, y, z)
  p.castShadow = false
}

function bank(scene, x, z, kind, color) {
  const g = new THREE.Group()
  box(g, 4.6, 3.4, 4, wall('#f1eee8'), 0, 1.7, 0)
  box(g, 4.8, 0.9, 4.2, color, 0, 3.45, 0)
  plate(g, kind, 3.4, 1.28, 0, 2.7, 2.13)
  door(g, x - 0.9, z + 2, -0.9, 2.02, 1, 2.1, '#2b3844')
  box(g, 1.5, 1.5, 0.06, flat('#31566b', { metalness: 0.6, roughness: 0.15 }), 1.1, 1.25, 2.04)
  box(g, 0.55, 0.8, 0.14, color, 2.05, 1.2, 2.06) // صراف آلي
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z, 4.6, 4)
}

function grocery(scene, x, z) {
  const g = new THREE.Group()
  box(g, 3.6, 2.8, 3, wall(pick(['#e7d4ad', '#d9e0d2', '#f0e2c8'])), 0, 1.4, 0)
  box(g, 2.8, 1.9, 0.04, '#241a12', 0, 0.95, 1.52)
  box(g, 3.9, 0.08, 1.2, pick(['#2f6f8f', '#b5483a', '#3d7a4a']), 0, 2.25, 2).rotation.x = 0.22
  box(g, 2.6, 0.9, 0.5, '#7a5636', 0, 0.45, 1.8)
  for (let i = 0; i < 18; i++) cyl(g, 0.07, 0.07, 0.24, pick(['#c0392b', '#e0872b', '#2e7d4f', '#f2e6c4', '#2a5d93']), -1.15 + (i % 9) * 0.29, 1.02 + Math.floor(i / 9) * 0.5, i < 9 ? 1.8 : 1.58)
  board(g, 'بقالة', pick(['الأمانة', 'البركة', 'التيسير', 'الوفاء', 'السلام']), 2.4, 0, 2.75, 1.6, { accent: '#b0452f' })
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z + 0.3, 3.6, 3.6)
}

function mall(scene, x, z, name, color) {
  const g = new THREE.Group()
  box(g, 15, 5.6, 6, wall('#ece7dd'), 0, 2.8, 0)
  box(g, 15.3, 1.5, 6.3, color, 0, 5.4, 0)
  for (let i = -3; i <= 3; i++) if (i) box(g, 1.7, 2.4, 0.06, flat('#3a6379', { metalness: 0.6, roughness: 0.12 }), i * 2.05, 1.5, 3.04)
  box(g, 3, 0.18, 1.4, color, 0, 3, 3.6)
  door(g, x, z + 3, 0, 3.02, 2, 2.6, '#2b3844')
  board(g, name, 'مجمع تجاري', 6.4, 0, 4.25, 3.2, { accent: color })
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z, 15, 6)
}

// أتاك الخير: جدران بيضاء وطنف أحمر بأعمدة ولوحة فوق السطح
function etak(scene, x, z) {
  const g = new THREE.Group()
  const red = '#a8332c'
  box(g, 15, 4.6, 6, wall('#eae5da'), 0, 2.3, 0)
  box(g, 15.4, 1.05, 6.4, red, 0, 4.7, 0)
  box(g, 15.5, 0.22, 6.5, '#8c8a72', 0, 4.72, 0)
  for (let i = -5; i <= 5; i++) box(g, 0.28, 1.35, 0.16, red, i * 1.45, 4.55, 3.22)
  for (const sx of [-5.6, -3.4, 3.4, 5.6]) { box(g, 1.3, 2.3, 0.06, flat('#4d6b52', { roughness: 0.3 }), sx, 1.45, 3.04); box(g, 0.85, 0.35, 0.3, '#cfd2d3', sx, 3.3, 3.15) }
  box(g, 3.2, 0.2, 1, '#d9d4c8', 0, 3.05, 3.4)
  door(g, x, z + 3, 0, 3.02, 2.4, 2.7, '#2b3844')
  board(g, 'أتاك الخير', 'Etak El Kheir', 2.8, -3.6, 3.62, 3.06, { accent: red })
  for (const sx of [-3, 3]) box(g, 0.14, 1.2, 0.14, '#8a8d90', sx, 5.7, 2.6)
  box(g, 7.2, 1.9, 0.1, '#d9d9d4', 0, 6.9, 2.6)
  plate(g, 'etak', 7, 1.75, 0, 6.9, 2.67)
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z, 15, 6)
}

// بيگ ماركت: مبنى رمادي بشريط كحلي ومشربية داكنة وبناء مستمر فوقه
function bigMarket(scene, x, z) {
  const g = new THREE.Group()
  const navy = '#232d55'
  box(g, 15, 6.6, 6, wall('#b9bbc0'), 0, 3.3, 0)
  box(g, 12.4, 2.3, 0.08, flat('#3c3f45', { roughness: 0.7 }), 0.8, 4, 3.04)
  for (let i = 0; i < 40; i++) box(g, 0.05, 2.3, 0.05, '#6b6f77', -5.2 + i * 0.31, 4, 3.1)
  box(g, 9, 1.35, 0.14, navy, 0, 5.9, 3.06)
  plate(g, 'big', 8.8, 1.3, 0, 5.9, 3.15)
  for (const y of [2.72, 2.92]) box(g, 15.05, 0.08, 6.05, navy, 0, y, 0)
  for (const sx of [-5, 5]) { box(g, 3, 1.9, 0.1, '#2743a8', sx, 1.25, 3.05); box(g, 2.2, 1, 0.04, '#bfe0c8', sx, 1.35, 3.12) }
  door(g, x, z + 3, 0, 3.02, 2.4, 2.5, '#3a6379')
  for (const sx of [-6, -3, 0, 3, 6]) { box(g, 0.3, 1.5, 0.3, '#9b968c', sx, 7.35, 0); for (const dx of [-0.08, 0.08]) cyl(g, 0.015, 0.015, 0.8, '#6a3b2a', sx + dx, 8.4, 0, 5) }
  box(g, 12.3, 0.18, 0.3, '#9b968c', 0, 8.05, 0)
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z, 15, 6)
}

// الفندق: رواق بأقواس صفراء وطوابق وردية وقاعة زجاجية خضراء في الأعلى
function hotel(scene, x, z) {
  const g = new THREE.Group()
  const pink = wall('#e8b48f'), yellow = wall('#e3b552'), trim = '#c8794f', glass = flat('#4a6a68', { metalness: 0.5, roughness: 0.2 })
  box(g, 20, 3, 5, yellow, 0, 1.5, -0.8)
  box(g, 20, 5, 6.2, pink, 0, 5.5, -0.2)
  for (const y of [3.05, 8.1]) box(g, 20.4, 0.28, 6.6, trim, 0, y, -0.2)
  for (let i = 0; i <= 10; i++) {
    const sx = -10 + i * 2
    cyl(g, 0.17, 0.2, 2.9, '#d99a62', sx, 1.45, 2.65, 12)
    box(g, 0.55, 0.22, 0.4, trim, sx, 2.8, 2.65)
    box(g, 0.22, 4.9, 0.08, '#d98f6a', sx, 5.55, 2.93)
  }
  for (let i = 0; i < 10; i++) {
    const sx = -9 + i * 2
    box(g, 1.3, 1.5, 0.05, glass, sx, 1.45, 1.72)
    for (const y of [4.4, 6.5]) {
      if (i % 3 === 1) { box(g, 1.6, 1.5, 0.05, '#6e4a3c', sx, y, 2.92); box(g, 1.7, 0.55, 0.12, '#e9e2d6', sx, y - 0.55, 3.05) }
      else box(g, 0.75, 0.85, 0.06, glass, sx, y, 2.93)
    }
  }
  box(g, 8, 2.1, 4, pink, 4, 9.2, -0.2)
  cyl(g, 3.3, 3.3, 1.5, flat('#2f8f63', { metalness: 0.4, roughness: 0.25 }), 4, 9.1, 0.2, 28).scale.z = 0.62
  for (let a = -6; a <= 6; a++) box(g, 0.07, 1.55, 0.07, '#e9e2d6', 4 + 3.32 * Math.sin(a * 0.2), 9.1, 0.2 + 2.06 * Math.cos(a * 0.2))
  box(g, 6.2, 1.6, 0.1, '#d9d9d4', 3, 11.2, 0.4)
  plate(g, 'hotel', 6, 1.5, 3, 11.2, 0.47)
  box(g, 2.6, 0.5, 1.2, '#e9e2d6', -1, 3, 3.2)
  door(g, x - 1, z + 1.7, -1, 1.72, 1.8, 2.4, '#2b3844')
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z - 0.8, 20, 5)
  for (let i = 0; i <= 10; i++) solid(x - 10 + i * 2, z + 2.65, 0.4)
}

function construction(scene, x, z) {
  const g = new THREE.Group()
  const block = '#a9a49a'
  for (const sx of [-3, 0, 3]) for (const sz of [-2, 2]) {
    box(g, 0.3, 3.4, 0.3, '#8f8a80', sx, 1.7, sz)
    for (const dx of [-0.08, 0.08]) cyl(g, 0.015, 0.015, 0.9, '#6a3b2a', sx + dx, 3.8, sz, 5) // حديد التسليح
  }
  box(g, 6.3, 1.9, 0.2, block, 0, 0.95, -2)
  box(g, 0.2, 2.6, 4, block, -3, 1.3, 0)
  box(g, 0.2, 1.1, 4, block, 3, 0.55, 0)
  box(g, 2.2, 0.9, 0.2, block, -1.9, 0.45, 2)
  for (let i = 0; i < 30; i++) box(g, 0.45, 0.22, 0.2, i % 4 ? block : '#98938a', 4 + (i % 5) * 0.47, 0.11 + Math.floor(i / 10) * 0.23, 1 + (Math.floor(i / 5) % 2) * 0.24)
  mesh(g, new THREE.ConeGeometry(1.5, 1.1, 18), '#c9a574', 1.2, 0.55, 3.6)
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z, 6.4, 4.4); solid(x + 5, z + 1.1, 2.4, 0.8); solid(x + 1.2, z + 3.6, 2.4)
}

function districts(scene) {
  school(scene, -49, 28, 'الإصلاح الرائد', '#e58aac')
  school(scene, -36, 28, 'مدارس زمزم', '#2f9158')
  school(scene, 36, 28, 'مدارس الخيار', '#2f6fd0')
  school(scene, 49, 28, 'مدارس الضياء', '#58b4d9')
  bank(scene, -25, 28, 'bankily', '#10798c')
  bank(scene, 18, 28, 'sedad', '#12803f')
  bank(scene, -45, 1, 'masrvi', '#13235a')
  bank(scene, 45, 1, 'كليك', '#e8780c')
  for (const [x, z] of [[-9, 28], [8, 28], [26, 28], [-31, 2], [31, 19], [-40, 15]]) grocery(scene, x, z)
  mall(scene, -42, 41, 'موريسنتر', '#1b4f8f')
  etak(scene, -22, 41)
  mall(scene, 18, 41, 'مجمع البيت', '#a1343c')
  bigMarket(scene, 39, 41)
  hotel(scene, -2, 41)
  for (const [x, z] of [[-47, -12], [41, -4], [48, 17], [-51, 14]]) construction(scene, x, z)
  for (let z = -18; z <= 46; z += 8) for (const x of [-60, 60]) house(scene, x, z, 5, 3, 4.5, pick(['#e6d3b0', '#d9b98e', '#efe6d3', '#c9a183']), { floors: rnd() > 0.7 ? 2 : 1 })
}

/* ---------- الأوساخ والتذاكر ---------- */
function scatter(scene, count, geo, colors, area, y = 0.04) {
  const inst = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide }), count)
  const o = new THREE.Object3D(), c = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const [x, z] = area()
    o.position.set(x, y, z)
    o.rotation.set(-Math.PI / 2 + between(-0.25, 0.25), between(-0.2, 0.2), between(0, 6.3))
    o.scale.setScalar(between(0.6, 1.4))
    o.updateMatrix()
    inst.setMatrixAt(i, o.matrix)
    inst.setColorAt(i, c.set(pick(colors)))
  }
  inst.receiveShadow = true
  scene.add(inst)
}

function litter(scene, bus) {
  const anywhere = () => [between(-52, 52), between(-18, 47)]
  scatter(scene, 600, new THREE.PlaneGeometry(0.16, 0.12), ['#f4f1e8', '#d8d2c0', '#8a6a45', '#c0392b', '#2a5d93'], anywhere)
  scatter(scene, 140, new THREE.CircleGeometry(0.13, 7), ['#1f1f22', '#6aa4d8', '#e9e9ec', '#4c8a55'], anywhere, 0.06)
  // تذاكر البيس المرمية حول المحطة
  scatter(scene, 240, new THREE.PlaneGeometry(0.14, 0.07), ['#f2c6d0', '#f7f0b8', '#cfe6f5', '#ffffff', '#d8f0cf'], () => {
    const a = between(0, 6.3), r = Math.pow(rnd(), 1.6) * 5.5
    return [bus.x - 1 + Math.cos(a) * r * 1.4, bus.z + Math.sin(a) * r * 0.6]
  }, 0.05)
}

/* ---------- الناس ---------- */
const SKINS = ['#9a6642', '#7a4a2c', '#b98258', '#5c3722', '#c6926a']

function someone(scene, { x, z, kind, seated = false, face }) {
  kind ??= pick(['m', 'f', 'm', 'f', 'child'])
  let p
  if (kind === 'child') {
    p = createChild(pick(['#3f7fc4', '#c0527a', '#3d8a5a', '#d9a03c', '#7b5ab0']))
  } else {
    const colors = kind === 'm' ? MAN_COLORS : WOMAN_COLORS
    p = createPerson({ gender: kind, color: pick(colors).hex, pattern: pick(['plain', 'dots', 'stripes']), skin: pick(SKINS), elder: rnd() > 0.82 })
    p.scale.set(between(0.92, 1.18), between(0.9, 1.07), between(0.92, 1.18))
  }
  if (seated) {
    p.userData.legs.forEach((l) => (l.visible = false))
    p.userData.body.position.y = kind === 'child' ? -0.25 : -0.52
  }
  p.userData.body.rotation.y = face ?? between(-3, 3)
  p.position.set(x, 0, z)
  scene.add(p)
  return p
}

// طاولة صغيرة وبائعها الجالس
function stall(scene, x, z, goods) {
  const g = new THREE.Group()
  box(g, 1.2, 0.07, 0.7, '#8a6038', 0, 0.55, 0)
  for (const sx of [-0.52, 0.52]) for (const sz of [-0.27, 0.27]) box(g, 0.06, 0.55, 0.06, '#6b4a2c', sx, 0.27, sz)
  for (let i = 0; i < 14; i++) mesh(g, new THREE.SphereGeometry(0.075, 8, 6), goods[i % goods.length], -0.48 + (i % 7) * 0.16, 0.66, i < 7 ? -0.13 : 0.13)
  box(g, 1.6, 0.02, 1.2, '#7a2f35', 0, 0.015, -0.7)
  g.position.set(x, 0, z)
  scene.add(g)
  solid(x, z, 1.2, 0.7); solid(x, z - 0.7, 0.8, 0.6)
  someone(scene, { x, z: z - 0.65, kind: pick(['f', 'f', 'm']), seated: true, face: 0 })
}

function vendors(scene, market, bus) {
  const goods = [['#c0392b', '#e0872b'], ['#5a8f3d', '#9fbf4a'], ['#d9b45b', '#8a5a1c'], ['#7a3f8f', '#c0527a']]
  ;[-7.5, -5.2, 6.8, 9.2].forEach((dx, i) => stall(scene, market.x + dx, market.z + 1.5, goods[i]))
  ;[-3.5, 3.8].forEach((dx, i) => stall(scene, market.x + dx, market.z + 4.2, goods[3 - i]))
  for (const [dx, dz] of [[-6, 3.2], [5.5, 3], [1.8, 5.4], [-1.8, 2.2], [8, 4]]) {
    solid(market.x + dx, market.z + dz, 0.5)
    someone(scene, { x: market.x + dx, z: market.z + dz })
  }
  // بائع التذاكر
  const sx = bus.x - 4.2, sz = bus.z - 0.4
  const g = new THREE.Group()
  box(g, 0.9, 0.06, 0.55, '#2f5d62', 0, 0.6, 0)
  for (const x of [-0.38, 0.38]) box(g, 0.05, 0.6, 0.45, '#24464a', x, 0.3, 0)
  for (let i = 0; i < 5; i++) box(g, 0.16, 0.03, 0.1, ['#f2c6d0', '#f7f0b8', '#cfe6f5', '#d8f0cf', '#fff'][i], -0.32 + i * 0.16, 0.65, 0.05)
  board(g, 'تذاكر البيس', null, 1.4, 0, 1.9, -0.5, { accent: '#1b66b1' })
  cyl(g, 0.03, 0.03, 1.8, '#6c747a', 0.75, 0.9, -0.5)
  g.position.set(sx, 0, sz)
  scene.add(g)
  solid(sx, sz, 0.9, 0.55); solid(sx, sz - 0.6, 0.6, 0.5)
  someone(scene, { x: sx, z: sz - 0.55, kind: 'm', seated: true, face: 0 })
}

function walkers(scene, count) {
  // مناطق المشي: [من x، إلى x، من z، إلى z]
  const zones = [[-30, -6, 0, 3], [2, 30, -3, 2], [-30, 30, -10, -8], [-50, 50, 32, 33], [-50, 50, 37, 38], [-30, 30, 20, 24], [-52, 52, 45, 48], [-14, 8, 8, 11]]
  return Array.from({ length: count }, (_, i) => {
    const [x1, x2, z1, z2] = zones[i % zones.length]
    const spot = () => ({ x: between(x1, x2), z: between(z1, z2) })
    const start = spot()
    const person = someone(scene, { ...start })
    return { person, spot, path: [], wait: between(0, 3), speed: person.userData.child ? 1.5 : between(0.7, 1.4) }
  })
}

/* ---------- السيارات والعربات ---------- */
function wheels(g, xs, z, r) {
  for (const x of xs) for (const s of [-z, z]) {
    cyl(g, r, r, 0.22, '#161718', x, r, s, 16).rotation.x = Math.PI / 2
    cyl(g, r * 0.45, r * 0.45, 0.24, flat('#b4b8bc', { metalness: 0.8, roughness: 0.35 }), x, r, s, 10).rotation.x = Math.PI / 2
  }
}
function shape(g, points, depth, material) {
  const s = new THREE.Shape()
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2 })
  geo.translate(0, 0, -depth / 2)
  mesh(g, geo, material)
}

// مقدمة كل مركبة نحو +x
function vehicle(type, color) {
  const g = new THREE.Group()
  const paint = flat(color, { roughness: 0.4, metalness: 0.35 })
  const glass = flat('#1d2a33', { roughness: 0.1, metalness: 0.6 })
  if (type === 'sedan' || type === 'taxi') {
    shape(g, [[-2, 0.4], [2, 0.4], [2.05, 0.85], [1.1, 0.98], [0.55, 1.45], [-0.8, 1.45], [-1.3, 1], [-2, 0.95]], 1.5, paint)
    for (const z of [-0.84, 0.84]) box(g, 1.2, 0.32, 0.02, glass, -0.12, 1.2, z)
    if (type === 'taxi') box(g, 0.5, 0.18, 0.7, '#e9e9e6', -0.15, 1.62, 0)
    wheels(g, [-1.3, 1.3], 0.78, 0.36)
  } else if (type === 'pickup') {
    shape(g, [[-2.3, 0.55], [2.2, 0.55], [2.25, 1.1], [1.35, 1.22], [0.95, 1.9], [-0.25, 1.9], [-0.35, 1.15], [-2.3, 1.15]], 1.65, paint)
    for (const z of [-0.91, 0.91]) box(g, 0.9, 0.45, 0.02, glass, 0.38, 1.55, z)
    box(g, 1.6, 0.35, 1.3, '#8a6a45', -1.35, 1.35, 0)
    wheels(g, [-1.5, 1.45], 0.86, 0.44)
  } else if (type === 'suv') {
    shape(g, [[-2.1, 0.55], [2.1, 0.55], [2.15, 1.15], [1.3, 1.3], [0.9, 2], [-2, 2], [-2.1, 1.2]], 1.7, paint)
    for (const z of [-0.94, 0.94]) for (const x of [-1.35, -0.3, 0.6]) box(g, 0.75, 0.46, 0.02, glass, x, 1.62, z)
    wheels(g, [-1.35, 1.35], 0.88, 0.46)
  } else {
    box(g, 3.6, 1.5, 2, paint, -0.9, 1.65, 0)
    box(g, 1.4, 1.7, 1.9, paint, 1.75, 1.55, 0)
    box(g, 0.04, 0.6, 1.7, glass, 2.47, 1.95, 0)
    box(g, 5, 0.25, 1.4, '#2d2f33', 0, 0.75, 0)
    wheels(g, [-2, -0.9, 1.8], 0.98, 0.5)
  }
  bake(g)
  return g
}

function cart() {
  const g = new THREE.Group()
  const wood = '#8a6038', coat = '#8b8178'
  box(g, 1.9, 0.12, 1.3, wood, -0.9, 0.75, 0)
  for (const z of [-0.68, 0.68]) { box(g, 1.9, 0.3, 0.07, wood, -0.9, 0.95, z); box(g, 1.8, 0.07, 0.07, wood, 0.8, 0.75, z * 0.55) }
  for (const z of [-0.8, 0.8]) mesh(g, new THREE.TorusGeometry(0.48, 0.07, 8, 24), '#26221e', -1, 0.55, z)
  for (const [x, z] of [[-1.5, -0.3], [-1.45, 0.35]]) cyl(g, 0.3, 0.3, 0.7, '#2a5d93', x, 1.15, z, 14)
  // الحمار
  mesh(g, new THREE.CapsuleGeometry(0.3, 0.75, 6, 12), coat, 1.45, 0.95, 0).rotation.z = Math.PI / 2
  mesh(g, new THREE.CapsuleGeometry(0.15, 0.38, 4, 10), coat, 2.1, 1.28, 0).rotation.z = -0.7
  mesh(g, new THREE.CapsuleGeometry(0.13, 0.3, 4, 10), coat, 2.38, 1.43, 0).rotation.z = -2
  for (const z of [-0.08, 0.08]) mesh(g, new THREE.ConeGeometry(0.055, 0.36, 8), coat, 2.18, 1.74, z).rotation.x = z * 2.5
  for (const x of [1.05, 1.85]) for (const z of [-0.18, 0.18]) cyl(g, 0.065, 0.05, 0.66, '#756c63', x, 0.33, z, 8)
  const driver = createPerson({ gender: 'm', color: MAN_COLORS[3].hex, skin: SKINS[1] })
  driver.userData.legs.forEach((l) => (l.visible = false))
  driver.userData.body.rotation.y = Math.PI / 2
  driver.position.set(-0.35, 0.28, 0)
  g.add(driver)
  return g
}

function traffic(scene) {
  const list = []
  const add = (obj, lane, dir, speed, x, half) => {
    obj.rotation.y = dir > 0 ? 0 : Math.PI
    obj.position.set(x, 0, lane)
    scene.add(obj)
    list.push({ obj, dir, speed, half })
  }
  add(vehicle('taxi', '#f2f2f0'), 7.1, -1, 7, 20, 2.1)
  add(vehicle('pickup', '#f2f2f0'), 7.1, -1, 7, -34, 2.4)
  add(vehicle('sedan', '#17181b'), -6.8, 1, 6, -10, 2.1)
  add(vehicle('truck', '#f2f2f0'), -6.8, 1, 6, 40, 2.7)
  add(vehicle('suv', '#17181b'), -5.2, -1, 6.5, 15, 2.2)
  add(vehicle('sedan', '#17181b'), 34.2, 1, 7, -45, 2.1)
  add(vehicle('suv', '#f2f2f0'), 34.2, 1, 7, 5, 2.2)
  add(vehicle('taxi', '#f2f2f0'), 35.9, -1, 6, 30, 2.1)
  add(vehicle('pickup', '#17181b'), 35.9, -1, 6, -20, 2.4)
  add(cart(), -5.2, -1, 1.7, -30, 2.6)
  add(cart(), 34.2, 1, 1.6, 28, 2.6)
  return list
}

export function createCity(scene, { market, bus }) {
  districts(scene)
  litter(scene, bus)
  vendors(scene, market, bus)
  return {
    // المتحركون يُنشؤون بعد دمج المباني
    start() {
      const people = walkers(scene, 34)
      const cars = traffic(scene)
      const last = new Map()
      return function update(dt, t, player, nav) {
        let planned = false
        for (const w of people) {
          const p = w.person.position
          if (w.wait > 0) { w.wait -= dt; continue }
          if (!w.path.length) {
            if (planned) continue // طريق واحد في كل إطار
            planned = true
            w.path = nav.findPath(p, w.spot())
            if (!w.path.length) w.wait = 2
            continue
          }
          const next = w.path[0]
          const d = Math.hypot(next.x - p.x, next.z - p.z) || 1
          const aheadX = p.x + ((next.x - p.x) / d) * 0.55, aheadZ = p.z + ((next.z - p.z) / d) * 0.55
          if (Math.hypot(player.position.x - aheadX, player.position.z - aheadZ) < 0.45) { stepTowards(w.person, p, 0, 0, t); continue }
          if (stepTowards(w.person, next, w.speed, dt, t)) { w.path.shift(); if (!w.path.length) w.wait = between(0.5, 4) }
        }
        const bodies = [player.position, ...people.map((w) => w.person.position)]
        for (const c of cars) {
          const p = c.obj.position
          // تقف المركبة لمن أمامها
          const blocked = bodies.some((b) => Math.abs(b.z - p.z) < 1.3 && (b.x - p.x) * c.dir > 0 && (b.x - p.x) * c.dir < c.half + 2)
          if (!blocked) p.x += c.dir * c.speed * dt
          if (p.x * c.dir > 70) p.x = -70 * c.dir
          // لا أحد يمر من خلال مركبة: ننزلق حولها دون أن نعلق خلفها
          const inside = (q) => Math.abs(q.x - p.x) < c.half + 0.2 && Math.abs(q.z - p.z) < 1.05
          for (const b of bodies) {
            if (!inside(b)) continue
            const was = last.get(b) ?? b
            if (!inside(was) && Math.abs(b.x - was.x) <= Math.abs(b.z - was.z)) {
              b.z = was.z
              b.x += (was.x >= p.x ? 1 : -1) * 5 * dt
            } else {
              if (!inside(was)) b.x = was.x
              b.z += (was.z >= p.z ? 1 : -1) * 5 * dt
            }
          }
        }
        for (const b of bodies) (last.get(b) ?? last.set(b, b.clone()).get(b)).copy(b)
      }
    },
  }
}
