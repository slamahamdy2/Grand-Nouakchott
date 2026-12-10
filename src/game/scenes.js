// المشاهد الداخلية: غرفة النوم، داخل البيس، قاعة الدرس
import * as THREE from 'three'
import { box, cyl, mesh, flat, wall, bake } from './kit.js'
import { createPerson, createChild, MAN_COLORS, WOMAN_COLORS } from './people.js'

let seed = 5
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = (list) => list[Math.floor(rnd() * list.length)]
const between = (a, b) => a + rnd() * (b - a)
const SKINS = ['#9a6642', '#7a4a2c', '#b98258', '#5c3722']
const glow = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false })

function extra(parent, x, z, { y = 0, face = 0, sit = false, gender = pick(['m', 'f']) } = {}) {
  const p = createPerson({ gender, color: pick(gender === 'm' ? MAN_COLORS : WOMAN_COLORS).hex, pattern: pick(['plain', 'dots', 'stripes']), skin: pick(SKINS) })
  if (sit) seat(p)
  p.userData.body.rotation.y = face
  p.position.set(x, y, z)
  parent.add(p)
  return p
}
function seat(p) {
  p.userData.legs.forEach((l) => (l.visible = false))
  p.userData.body.position.y = -0.42
}
function windowPane(g, x, y, z, w, h) {
  box(g, w + 0.16, h + 0.16, 0.06, '#e8e2d4', x, y, z)
  const sky = mesh(g, new THREE.PlaneGeometry(w, h), glow('#bfe0f5'), x, y, z + 0.04)
  sky.castShadow = false
  for (let i = 0; i < 7; i++) box(g, w, 0.035, 0.05, '#d9d2c0', x, y - h / 2 + (i + 0.5) * (h / 7), z + 0.07)
}

/* ---------- غرفة النوم ---------- */
function clothesPile(g, x, y, z, size = 1, count = 90) {
  const colors = ['#c0392b', '#2f5f93', '#f2efe8', '#3d6b45', '#c8a43c', '#23252a', '#7ea3e4', '#f2a7c0', '#8a6a45', '#35507a']
  for (let i = 0; i < count; i++) {
    const level = Math.pow(rnd(), 1.4), r = (1 - level) * 0.62 * size
    const a = between(0, 6.3)
    const shape = rnd() > 0.45 ? new THREE.CapsuleGeometry(between(0.045, 0.09), between(0.2, 0.46), 3, 7) : new THREE.BoxGeometry(between(0.24, 0.46), between(0.045, 0.09), between(0.18, 0.34), 2, 1, 2)
    const m = mesh(g, shape, pick(colors), x + Math.cos(a) * r * Math.sqrt(rnd()), y + level * 0.85 * size, z + Math.sin(a) * r * Math.sqrt(rnd()) * 0.75)
    m.rotation.set(between(-0.5, 0.5), a, between(-1.7, 1.7))
  }
}

function bedroom() {
  const g = new THREE.Group()
  const wood = '#8a5a34', dark = '#5d3b22'
  box(g, 7, 0.1, 6, '#b99d7c', 0, -0.05, 0)
  box(g, 7, 3.4, 0.15, wall('#35605a'), 0, 1.7, -3)
  box(g, 0.15, 3.4, 6, wall('#2f544f'), -3.5, 1.7, 0)
  box(g, 0.15, 3.4, 6, wall('#2f544f'), 3.5, 1.7, 0)
  box(g, 3, 0.02, 2.2, '#7a2f35', 0.4, 0.01, 0.6)
  box(g, 2.5, 0.025, 1.7, '#9b4a44', 0.4, 0.014, 0.6)
  // السرير
  box(g, 2.3, 0.34, 2.7, wood, -2.1, 0.22, -1.55)
  box(g, 2.18, 0.2, 2.58, '#d9a642', -2.1, 0.48, -1.55)
  for (let i = -3; i <= 3; i++) { box(g, 0.05, 0.205, 2.585, '#a8742c', -2.1 + i * 0.3, 0.481, -1.55); box(g, 2.185, 0.206, 0.05, '#b98733', -2.1, 0.482, -1.55 + i * 0.36) }
  box(g, 2.3, 1, 0.14, dark, -2.1, 0.6, -2.9)
  box(g, 0.8, 0.14, 0.45, '#f4f1ea', -2.55, 0.64, -2.5)
  clothesPile(g, -1.55, 0.68, -0.95)
  // التسريحة ومرآتها وكرسيها
  box(g, 1.5, 0.08, 0.55, wood, 1.1, 0.82, -2.65)
  for (const x of [0.55, 1.65]) { box(g, 0.4, 0.78, 0.5, wood, x, 0.39, -2.65); for (let i = 0; i < 3; i++) box(g, 0.14, 0.025, 0.02, '#d9b45b', x, 0.2 + i * 0.24, -2.39) }
  mesh(g, new THREE.CircleGeometry(0.52, 32), flat('#cfe0e8', { metalness: 1, roughness: 0.05 }), 1.1, 1.55, -2.89).scale.set(0.85, 1.15, 1)
  mesh(g, new THREE.TorusGeometry(0.52, 0.04, 8, 40), '#c9a14a', 1.1, 1.55, -2.89).scale.set(0.85, 1.15, 1)
  for (let i = 0; i < 6; i++) cyl(g, 0.035, 0.045, between(0.1, 0.24), pick(['#e0567a', '#7ea3e4', '#d9b45b', '#fff']), 0.62 + i * 0.19, 0.95, -2.7 + between(-0.1, 0.1))
  cyl(g, 0.26, 0.26, 0.1, '#9b4a44', 1.1, 0.48, -2.05, 18); cyl(g, 0.04, 0.05, 0.45, dark, 1.1, 0.23, -2.05)
  // طاولة الأكل والمراجعة
  box(g, 1.8, 0.09, 1, '#a9742f', 1.7, 0.76, 0.2)
  for (const x of [0.9, 2.5]) for (const z of [-0.22, 0.62]) box(g, 0.09, 0.74, 0.09, dark, x, 0.37, z)
  box(g, 0.62, 0.1, 0.6, wood, 1.6, 0.42, -0.62); box(g, 0.62, 0.7, 0.08, wood, 1.6, 0.8, -0.92)
  for (const s of [-1, 1]) { const page = box(g, 0.36, 0.025, 0.46, '#f7f5ee', 1.6 + s * 0.185, 0.825, 0.12); page.rotation.z = s * 0.07; for (let i = 0; i < 7; i++) box(g, 0.28, 0.004, 0.012, '#47608f', 1.6 + s * 0.185, 0.85, -0.06 + i * 0.06) }
  box(g, 0.2, 0.035, 0.34, '#2a2d33', 1.05, 0.825, 0.25)
  for (let i = 0; i < 12; i++) box(g, 0.035, 0.012, 0.03, i < 2 ? '#c0392b' : '#8d939b', 1 + (i % 3) * 0.05, 0.85, 0.22 + Math.floor(i / 3) * 0.05)
  box(g, 0.2, 0.07, 0.08, '#2f6fd0', 2.15, 0.84, 0.4); box(g, 0.06, 0.072, 0.082, '#fff', 2.05, 0.84, 0.4)
  cyl(g, 0.07, 0.08, 0.24, '#f4f2ec', 2.4, 0.92, 0.05); cyl(g, 0.02, 0.02, 0.12, '#23252a', 2.4, 1.1, 0.05)
  cyl(g, 0.13, 0.1, 0.05, '#c9d2d8', 1.1, 0.84, -0.1, 16); cyl(g, 0.05, 0.04, 0.09, '#d9a03c', 2.3, 0.86, -0.18)
  // تفاصيل
  windowPane(g, -1.7, 2.2, -2.9, 1.3, 0.95)
  box(g, 1.15, 0.8, 0.05, '#e8e0cc', 2.7, 2.15, -2.9); box(g, 0.98, 0.63, 0.052, '#7f9c76', 2.7, 2.15, -2.9); box(g, 0.98, 0.25, 0.054, '#bfd8e8', 2.7, 2.34, -2.9)
  box(g, 0.55, 2.3, 1.3, dark, -3.2, 1.15, 1.2); box(g, 0.02, 2.1, 0.03, '#d9b45b', -2.91, 1.15, 1.2)
  for (const [x, z, a] of [[-0.6, 0.4, 0.4], [-0.35, 0.55, -0.7], [0.1, 1.7, 1.9], [-1, 1.4, 0.9]]) mesh(g, new THREE.CapsuleGeometry(0.07, 0.17, 4, 8), '#3a2a1e', x, 0.06, z).rotation.set(Math.PI / 2, 0, a)
  for (let i = 0; i < 26; i++) box(g, between(0.06, 0.2), 0.008, between(0.05, 0.14), pick(['#f4f1e8', '#d8d2c0', '#c0392b', '#7ea3e4']), between(-1, 3), 0.025, between(-0.4, 2.2)).rotation.y = between(0, 3)
  cyl(g, 0.012, 0.012, 0.7, '#222', 0, 3.05, -1.2); mesh(g, new THREE.SphereGeometry(0.1, 16, 12), glow('#ffe9b0'), 0, 2.68, -1.2)
  return g
}

/* ---------- شخصية اللقطات القريبة: وجه ويدان ---------- */
// الوضعيات: cheek يد على الخد، write قلم، strap يمسك المقبض، phone يحمل الهاتف، rest
function hero(look, { outfit = 'street', pose = 'rest', red = false, tears = false, closed = 0, bag = false } = {}) {
  const root = new THREE.Group()
  const man = look.gender === 'm'
  const skin = flat('#8f5a38', { roughness: 0.6 }), hair = flat('#17110d', { roughness: 0.95 }), lip = flat('#6e3a30')
  const cloth = flat(outfit === 'home' && man ? '#f4f3ee' : look.color, { roughness: 0.55, side: THREE.DoubleSide })
  const trim = flat('#b8862f', { metalness: 0.35, roughness: 0.45 })
  const ball = (g, r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(g, new THREE.SphereGeometry(r, 28, 20), m, x, y, z); o.scale.set(sx, sy, sz); return o }
  const tank = outfit === 'home' && man

  // الجذع
  mesh(root, new THREE.CylinderGeometry(0.22, 0.2, 0.46, 28), cloth, 0, 0.23, 0).scale.z = 0.66
  ball(root, 0.25, cloth, 0, 0.45, 0, 1.12, 0.62, 0.66)
  if (man && !tank) {
    for (const x of [-1, 1]) {
      const wing = ball(root, 0.2, cloth, x * 0.25, 0.28, -0.02, 0.8, 1.5, 0.6); wing.rotation.z = x * 0.22
      limb(root, [x * 0.04, 0.6, 0.15], [x * 0.012, 0.33, 0.18], 0.014, 0.014, trim)
      limb(root, [x * 0.09, 0.58, 0.14], [x * 0.09, 0.2, 0.17], 0.012, 0.012, trim)
    }
    ball(root, 0.035, trim, 0.09, 0.2, 0.17, 1, 1.4, 0.4)
  }
  if (tank) ball(root, 0.09, skin, 0, 0.57, 0.1, 1.3, 0.7, 0.7)
  if (bag) for (const x of [-1, 1]) limb(root, [x * 0.16, 0.55, 0.12], [x * 0.17, 0.12, 0.17], 0.025, 0.025, flat('#3b4a35'))
  limb(root, [0, 0.52, 0], [0, 0.7, 0.01], 0.07, 0.062, skin)

  // الرأس
  const head = new THREE.Group()
  head.position.set(0, 0.7, 0.01)
  ball(head, 0.15, skin, 0, 0.15, 0, 0.92, 1.12, 0.95)
  ball(head, 0.06, skin, 0, 0.045, 0.07, 1.25, 0.85, 1)
  const lids = []
  for (const x of [-1, 1]) {
    ball(head, 0.026, flat(red ? '#e8b3a6' : '#f1ece4', { roughness: 0.3 }), x * 0.052, 0.17, 0.124, 1.15, 0.78, 0.6)
    ball(head, 0.012, flat('#1d120b', { roughness: 0.2 }), x * 0.052, 0.167, 0.14)
    lids.push(ball(head, 0.03, skin, x * 0.052, 0.19, 0.13, 1.18, 0.35, 0.65))
    const brow = mesh(head, new THREE.CapsuleGeometry(0.007, 0.05, 4, 8), hair, x * 0.056, 0.212, 0.138)
    brow.rotation.z = Math.PI / 2 + (tears ? x * -0.35 : x * -0.06)
    ball(head, 0.03, skin, x * 0.142, 0.15, -0.005, 0.5, 1.15, 0.8)
    if (tears) for (const [y, z] of [[0.135, 0.143], [0.1, 0.136]]) ball(head, 0.009, flat('#bfe6ff', { roughness: 0.05, metalness: 0.4 }), x * 0.066, y, z, 0.8, 1.7, 0.7)
  }
  ball(head, 0.026, skin, 0, 0.125, 0.142, 1, 1.3, 1)
  ball(head, 0.032, skin, 0, 0.1, 0.14, 1.35, 0.7, 0.8)
  const mouth = ball(head, 0.028, lip, 0, 0.056, 0.132, 1.3, red ? 0.75 : 0.35, 0.5)
  if (man) {
    mesh(head, new THREE.SphereGeometry(0.155, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.34), hair, 0, 0.158, -0.006).scale.set(0.95, 1.14, 0.99)
    mesh(head, new THREE.SphereGeometry(0.154, 28, 14, Math.PI * 0.95, Math.PI * 1.1, Math.PI * 0.2, Math.PI * 0.42), hair, 0, 0.155, -0.008).scale.set(0.95, 1.12, 0.98)
    mesh(head, new THREE.TorusGeometry(0.036, 0.006, 6, 16, Math.PI), hair, 0, 0.064, 0.143)
    ball(head, 0.032, hair, 0, 0.018, 0.108, 1.3, 0.6, 0.7)
  } else {
    // الملحفة تغطي الشعر وتحيط بالوجه
    mesh(head, new THREE.SphereGeometry(0.178, 36, 22, Math.PI * 0.82, Math.PI * 1.36, 0, Math.PI * 0.72), cloth, 0, 0.162, -0.012).scale.set(1, 1.14, 1.04)
    mesh(head, new THREE.SphereGeometry(0.178, 36, 12, 0, Math.PI * 2, 0, Math.PI * 0.24), cloth, 0, 0.166, 0).scale.set(1, 1.14, 1.05)
    limb(root, [-0.12, 0.82, -0.08], [-0.17, 0.42, 0.04], 0.07, 0.12, cloth)
    limb(root, [0.12, 0.82, -0.08], [0.17, 0.42, -0.02], 0.07, 0.12, cloth)
    limb(root, [-0.17, 0.55, 0.06], [0.14, 0.36, 0.17], 0.055, 0.09, cloth)
  }
  root.add(head)

  // الذراعان: [المرفق، اليد]
  const sleeve = tank ? skin : cloth
  const rest = (x) => [[x * 0.34, 0.2, 0.1], [x * 0.18, 0.12, 0.3]]
  const arms = { left: rest(-1), right: rest(1) }
  if (pose === 'cheek') { arms.right = [[0.3, 0.27, 0.33], [0.145, 0.76, 0.12]]; arms.left = [[-0.36, 0.25, 0.28], [-0.12, 0.27, 0.46]] }
  if (pose === 'write') { arms.right = [[0.31, 0.27, 0.33], [0.145, 0.76, 0.12]]; arms.left = [[-0.37, 0.25, 0.25], [-0.07, 0.3, 0.5]] }
  if (pose === 'strap') arms.left = [[-0.41, 0.74, 0.02], [-0.3, 1.05, 0.06]]
  if (pose === 'phone') { arms.left = [[-0.34, 0.2, 0.18], [-0.09, 0.38, 0.36]]; arms.right = [[0.34, 0.2, 0.18], [0.09, 0.38, 0.36]] }
  for (const [x, [elbow, hand]] of [[-1, arms.left], [1, arms.right]]) {
    const shoulder = [x * 0.24, 0.49, 0]
    limb(root, shoulder, elbow, tank ? 0.074 : 0.092, tank ? 0.055 : 0.085, sleeve)
    limb(root, elbow, hand, tank ? 0.052 : 0.07, 0.033, tank ? skin : cloth)
    ball(root, 0.047, skin, ...hand, 0.85, 1.1, 0.75)
    for (let i = -1.5; i <= 1.5; i++) limb(root, [hand[0] + i * 0.019, hand[1], hand[2] + 0.015], [hand[0] + i * 0.022 - x * 0.012, hand[1] + (pose === 'strap' && x < 0 ? -0.07 : 0.062), hand[2] + 0.035], 0.012, 0.009, skin)
  }
  if (pose === 'write') limb(root, [-0.05, 0.25, 0.53], [-0.11, 0.45, 0.49], 0.008, 0.011, flat('#dfe3e8', { metalness: 0.7, roughness: 0.3 }))
  if (pose === 'phone') { box(root, 0.13, 0.24, 0.018, '#6d1a30', 0, 0.45, 0.4).rotation.x = -0.35; box(root, 0.05, 0.05, 0.012, '#15171a', 0.03, 0.52, 0.425).rotation.x = -0.35 }

  const drowsy = (v) => {
    const k = Math.max(closed, v)
    for (const lid of lids) { lid.scale.y = 0.35 + k * 0.62; lid.position.y = 0.19 - k * 0.02 }
    head.rotation.set(v * 0.22, 0, v * -0.2)
    mouth.scale.y = (red ? 0.75 : 0.35) + v * 0.5
  }
  drowsy(0)
  if (pose === 'cheek' || pose === 'write') head.rotation.z = -0.16
  root.userData = { head, drowsy }
  return root
}

/* ---------- السرير وكومة الملابس ---------- */
function bed() {
  const g = new THREE.Group()
  const wood = '#d9a868'
  box(g, 9, 0.1, 7, '#2a1f1a', 0, -0.05, 0)
  box(g, 9, 4.5, 0.15, wall('#17332c'), 0, 2.2, -2.2)
  box(g, 3.9, 0.55, 2.6, wood, 0, 0.3, 0)
  box(g, 3.7, 0.14, 2.4, '#d8a53c', 0, 0.62, 0)
  for (let i = -9; i <= 9; i++) box(g, i % 3 ? 0.02 : 0.07, 0.142, 2.41, i % 3 ? '#f0cd6a' : '#8d5f22', i * 0.19, 0.621, 0)
  for (let i = -5; i <= 5; i++) box(g, 3.71, 0.143, i % 3 ? 0.02 : 0.07, i % 3 ? '#f0cd6a' : '#a06c28', 0, 0.622, i * 0.2)
  box(g, 0.16, 0.9, 2.6, wood, 1.9, 0.75, 0)
  box(g, 0.55, 0.22, 1.1, '#f2efe8', 1.5, 0.8, 0)
  // جبل الملابس
  clothesPile(g, -0.75, 0.75, -0.35, 1.5, 260)
  for (let i = 0; i < 7; i++) box(g, 0.55, 0.07, 0.42, ['#35507a', '#8aa3c4', '#6b7f5a', '#d9d4c6'][i % 4], 0.12, 0.73 + i * 0.072, -0.55)
  box(g, 0.4, 0.02, 0.55, '#3b2450', -0.15, 0.7, 0.85).rotation.y = 0.35
  // اللوحة على الحائط
  box(g, 1.5, 1.1, 0.06, '#e9e2cf', 0.85, 2.35, -2.1)
  box(g, 1.2, 0.8, 0.07, '#a9c4d6', 0.85, 2.35, -2.095)
  box(g, 1.2, 0.34, 0.08, '#5d7344', 0.85, 2.12, -2.095)
  return g
}
function legs(parent, color) {
  const m = flat(color, { roughness: 0.8 }), g = new THREE.Group()
  for (const z of [0.2, 0.55]) {
    limb(g, [0.8, 0.85, z], [0.05, 0.84, z + 0.08], 0.14, 0.11, m)
    limb(g, [0.05, 0.84, z + 0.08], [-0.6, 0.8, z + 0.14], 0.11, 0.075, m)
    mesh(g, new THREE.CapsuleGeometry(0.075, 0.13, 6, 12), '#8f5a38', -0.7, 0.88, z + 0.14)
  }
  parent.add(g)
  return g
}

/* ---------- داخل البيس ---------- */
function busInside() {
  const g = new THREE.Group()
  box(g, 4.4, 0.1, 9, '#4a4c52', 0, -0.05, -1)
  for (const s of [-1, 1]) {
    box(g, 0.12, 1.1, 9, '#eef0ee', s * 2.2, 0.55, -1)
    box(g, 0.12, 0.5, 9, '#128f8b', s * 2.2, 2.6, -1)
    for (let z = -5; z <= 3; z += 1.6) {
      box(g, 0.14, 1.3, 0.16, '#15191c', s * 2.2, 1.75, z)
      const view = mesh(g, new THREE.PlaneGeometry(1.45, 1.2), glow(z % 3.2 ? '#e8d9b8' : '#c9e2f2'), s * 2.19, 1.73, z + 0.8)
      view.rotation.y = -s * Math.PI / 2; view.castShadow = false
    }
    cyl(g, 0.025, 0.025, 9, flat('#c9ced3', { metalness: 0.8, roughness: 0.3 }), s * 0.3, 2.28, -1).rotation.x = Math.PI / 2
    for (let z = -4.5; z <= 1.2; z += 0.55) {
      cyl(g, 0.012, 0.012, 0.18, '#d9d4c4', s * 0.3, 2.18, z, 6)
      mesh(g, new THREE.TorusGeometry(0.085, 0.018, 8, 3), '#efe9dc', s * 0.3, 2.02, z)
    }
    cyl(g, 0.028, 0.028, 2.4, '#d9a03c', s * 0.85, 1.2, -1.6)
  }
  box(g, 4.4, 2.9, 0.12, '#cfc9b8', 0, 1.45, -5.5)
  windowPane(g, 0, 1.9, -5.42, 2.4, 0.9)
  // الزحام حولك
  for (let i = 0; i < 7; i++) for (const x of [-1.2, -0.5, 0.55, 1.2]) {
    const p = extra(g, x + between(-0.15, 0.15), -3.9 + i * 0.6, { face: between(-0.9, 0.9) })
    if (i === 6 && Math.abs(x) < 1) p.visible = false
  }
  extra(g, -0.78, 0.35, { face: 1.3, gender: 'm' }); extra(g, 0.82, 0.2, { face: -1.1, gender: 'f' })
  extra(g, 0.8, 1.35, { face: Math.PI - 0.5, gender: 'm' })
  return g
}

/* ---------- قاعة الدرس ---------- */
function classroom() {
  const g = new THREE.Group()
  box(g, 10, 0.1, 12, '#b3a58c', 0, -0.05, -2)
  box(g, 10, 4.4, 0.15, wall('#e9d79a'), 0, 2.2, -7)
  box(g, 0.15, 4.4, 12, wall('#dfcc8e'), -4.6, 2.2, -2); box(g, 0.15, 4.4, 12, wall('#dfcc8e'), 4.6, 2.2, -2)
  windowPane(g, 1.35, 2.35, -6.9, 1.9, 1.3); windowPane(g, 3.5, 2.35, -6.9, 1.9, 1.3)
  box(g, 1.7, 1.25, 0.08, '#6b4a2c', -1.7, 2.1, -6.9); box(g, 1.55, 1.1, 0.1, '#1f4a3d', -1.7, 2.1, -6.9)
  mesh(g, new THREE.TorusGeometry(0.33, 0.025, 8, 28), '#444', 0, 2.95, -6.8)
  for (let i = 0; i < 4; i++) box(g, 0.09, 0.28, 0.02, '#8d939b', 0, 2.95, -6.8).rotation.z = i * 0.8
  // صفوف الطلاب خلفك ووجوههم نحوك
  for (let row = 0; row < 5; row++) {
    const z = -0.9 - row * 1.15, y = row * 0.12
    box(g, 8.4, 0.09, 0.42, '#8a5a34', 0, 0.74 + y, z + 0.38); box(g, 8.4, 0.5, 0.06, '#7a4e2c', 0, 0.47 + y, z + 0.58)
    for (let x = -3.4; x <= 3.5; x += 0.85) if (rnd() > 0.12) extra(g, x + between(-0.12, 0.12), z, { sit: true, y, face: between(-0.3, 0.3) })
  }
  // زميلك يلوّح بكراسته
  box(g, 0.3, 0.38, 0.015, '#f4f6fb', -0.62, 1.3, -0.45).rotation.z = 0.45
  box(g, 0.3, 0.05, 0.017, '#2f6fd0', -0.62, 1.36, -0.448).rotation.z = 0.45
  // طاولتك
  box(g, 2.6, 0.09, 0.75, '#9b6a3c', 0, 0.76, 0.62); box(g, 2.6, 0.25, 0.05, '#7a4e2c', 0, 0.6, 0.98)
  box(g, 0.42, 0.016, 0.32, '#f7f5ee', 0.34, 0.815, 0.66).rotation.y = -0.2
  for (let i = 0; i < 8; i++) box(g, 0.36, 0.002, 0.006, '#7c93bd', 0.34, 0.825, 0.54 + i * 0.033).rotation.y = -0.2
  box(g, 0.2, 0.016, 0.018, '#1d4ed8', 0.02, 0.82, 0.76).rotation.y = 0.5
  return g
}

/* ---------- طاولة المراجعة ---------- */
function study() {
  const g = new THREE.Group()
  box(g, 10, 0.1, 9, '#3b3226', 0, -0.05, -1)
  box(g, 10, 4.5, 0.15, wall('#2b2430'), 0, 2.2, -3.4)
  // الدرج
  for (let i = 0; i < 9; i++) box(g, 0.34, 0.2 + i * 0.22, 0.8, '#4a2a19', -2.1 + i * 0.24, (0.2 + i * 0.22) / 2, -2.8)
  for (let i = 0; i < 9; i++) cyl(g, 0.022, 0.022, 0.6, '#2a170d', -2.1 + i * 0.24, 0.5 + i * 0.22, -2.45)
  limb(g, [-2.2, 0.78, -2.45], [-0.1, 2.62, -2.45], 0.04, 0.04, flat('#2a170d'))
  // المطبخ ونافذته
  box(g, 1.9, 2.9, 0.1, wall('#cfc9a8'), 1.35, 1.45, -3.28)
  windowPane(g, 1.25, 2.05, -3.2, 1.1, 0.75)
  box(g, 1.8, 0.08, 0.5, '#d8d3c4', 1.35, 1.22, -3)
  for (let i = 0; i < 9; i++) cyl(g, 0.07, 0.08, 1.15, i % 2 ? '#6f8a4a' : '#5f7a3d', 0.75 + i * 0.14, 0.6, -2.95, 8)
  for (let i = 0; i < 40; i++) mesh(g, new THREE.SphereGeometry(0.075, 7, 5), i % 2 ? '#4d6b45' : '#7d9468', -0.55 + between(-0.25, 0.25), 1.3 + between(0, 0.75), -2.1 + between(-0.15, 0.15)).scale.set(0.7, 1.3, 0.4)
  cyl(g, 0.17, 0.12, 0.3, '#8a4a32', -0.55, 1.1, -2.1)
  // الطاولة وما عليها
  box(g, 2.6, 0.1, 1.25, '#a8741f', 0, 0.76, 0.72)
  for (const x of [-1.15, 1.15]) box(g, 0.1, 0.74, 0.1, '#6b4a14', x, 0.37, 1.2)
  for (const s of [-1, 1]) {
    const page = new THREE.Group()
    box(page, 0.36, 0.022, 0.44, '#f6f5ef', 0, 0, 0)
    for (let i = -4; i <= 4; i++) { box(page, 0.35, 0.001, 0.003, '#c3cede', 0, 0.0125, i * 0.046); box(page, 0.003, 0.001, 0.43, '#c3cede', i * 0.039, 0.0125, 0) }
    for (let i = 0; i < 6; i++) box(page, between(0.1, 0.27), 0.002, 0.011, '#26304a', between(-0.04, 0.04), 0.014, -0.14 + i * 0.058).rotation.y = between(-0.05, 0.05)
    page.position.set(s * 0.185, 0.83, 0.62); page.rotation.set(0, 0, s * 0.05); g.add(page)
  }
  const phone = box(g, 0.19, 0.022, 0.38, '#f3f3f1', -0.56, 0.82, 0.62); phone.rotation.y = -0.6
  for (const [x, z] of [[-0.66, 0.76], [-0.6, 0.8], [-0.62, 0.72]]) cyl(g, 0.025, 0.025, 0.012, '#15171a', x, 0.84, z, 12)
  const calc = new THREE.Group()
  box(calc, 0.26, 0.035, 0.44, '#2c3038', 0, 0, 0); box(calc, 0.2, 0.004, 0.09, '#9fb59a', 0, 0.02, -0.14)
  for (let i = 0; i < 24; i++) box(calc, 0.036, 0.012, 0.028, i === 4 || i === 5 ? '#b8433a' : '#8d939b', -0.09 + (i % 4) * 0.06, 0.022, -0.05 + Math.floor(i / 4) * 0.044)
  calc.position.set(-0.4, 0.83, 1.05); calc.rotation.y = -0.5; g.add(calc)
  box(g, 0.1, 0.09, 0.1, '#e9e9e4', 0.06, 0.855, 1.1).rotation.y = 0.4
  box(g, 0.2, 0.07, 0.09, '#2f5fb8', 0.38, 0.845, 1.02).rotation.y = -0.3; box(g, 0.07, 0.072, 0.092, '#f2f2f0', 0.27, 0.846, 0.986).rotation.y = -0.3
  cyl(g, 0.075, 0.082, 0.24, '#f4f4f1', 0.6, 0.93, 0.72, 18); cyl(g, 0.078, 0.083, 0.1, '#2456a8', 0.6, 0.91, 0.72, 18)
  cyl(g, 0.028, 0.035, 0.07, '#e9e9e4', 0.6, 1.09, 0.72); cyl(g, 0.012, 0.012, 0.11, '#17181b', 0.6, 1.18, 0.72)
  return g
}

function phoneTexture() {
  const c = document.createElement('canvas')
  c.width = 540; c.height = 1100
  const x = c.getContext('2d')
  const round = (a, b, w, h, r, color) => { x.fillStyle = color; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill() }
  round(0, 0, 540, 1100, 96, '#8e2434'); round(8, 8, 524, 1084, 90, '#c0394a'); round(20, 20, 500, 1060, 78, '#05070a')
  const bg = x.createLinearGradient(0, 30, 0, 1070)
  bg.addColorStop(0, '#1b2a48'); bg.addColorStop(0.25, '#111d2b'); bg.addColorStop(1, '#122427')
  x.fillStyle = bg; x.beginPath(); x.roundRect(30, 30, 480, 1040, 68); x.fill()
  round(165, 30, 210, 48, 22, '#05070a')
  x.direction = 'ltr'; x.textBaseline = 'alphabetic'
  const text = (t, a, b, size, color, weight = 400) => { x.fillStyle = color; x.font = `${weight} ${size}px -apple-system, "Segoe UI", Arial, sans-serif`; x.fillText(t, a, b); return x.measureText(t).width }
  text('07:45', 70, 78, 26, '#fff', 600)
  for (let i = 0; i < 4; i++) round(392 + i * 11, 74 - i * 5, 7, 8 + i * 5, 2, '#fff')
  round(446, 58, 44, 22, 6, '#fff')
  ;['6:00', '6:02', '6:04', '6:06', '6:08', '6:09'].forEach((time, i) => {
    const y = 190 + i * 128
    const w = text(time, 62, y, 72, '#fff', 300)
    text('a.m.', 70 + w, y, 30, '#fff')
    ;[...'DLMXJVS'].forEach((d, k) => text(d, 64 + k * 24, y + 36, 21, k && k < 6 ? '#9d8cf0' : '#6d7480', 600))
    round(388, y - 38, 82, 46, 23, '#b6a8f6'); round(430, y - 34, 38, 38, 19, '#fff')
    x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(62, y + 58, 416, 2)
  })
  x.globalAlpha = 0.35; text('6:10', 62, 958, 72, '#fff', 300); x.globalAlpha = 1
  round(70, 965, 330, 82, 41, 'rgba(80,92,104,.92)'); round(80, 973, 76, 66, 33, 'rgba(255,255,255,.22)')
  x.strokeStyle = '#fff'; x.lineWidth = 4
  const ring = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, Math.PI * 2); x.stroke() }
  ring(118, 1008, 15); x.fillStyle = '#fff'; x.fillRect(116, 997, 4, 13)
  ring(198, 1006, 17); x.beginPath(); x.ellipse(198, 1006, 7, 17, 0, 0, Math.PI * 2); x.stroke()
  ring(272, 1008, 15); x.beginPath(); x.moveTo(272, 1008); x.lineTo(281, 999); x.stroke()
  x.beginPath(); x.moveTo(336, 990); x.lineTo(362, 990); x.lineTo(336, 1024); x.lineTo(362, 1024); x.closePath(); x.stroke()
  round(165, 1056, 210, 7, 3, '#fff')
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

// تُنظر الشخصية من خلف كتفها وفي يدها الهاتف
function alarms() {
  const g = new THREE.Group()
  box(g, 9, 11, 0.2, '#15201e', 0, 0, -2.6)
  // خزانة صغيرة في الأعلى
  const night = new THREE.Group()
  box(night, 1.25, 1.7, 0.7, '#d9a86a', 0, 0, 0)
  for (const y of [0.55, -0.05]) { box(night, 1.05, 0.5, 0.04, '#e8bd80', 0, y, 0.37); mesh(night, new THREE.SphereGeometry(0.055, 10, 8), '#8a5a2c', 0, y, 0.42) }
  box(night, 1.05, 0.6, 0.04, '#6b4a2c', 0, -0.62, 0.37)
  night.position.set(-1.35, 2.35, -1.5); night.rotation.z = -0.06; g.add(night)
  box(g, 5, 1.5, 0.6, '#f2f0ea', 0.3, -3.35, -0.4).rotation.z = 0.08
  const phone = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.89), new THREE.MeshBasicMaterial({ map: phoneTexture(), transparent: true, toneMapped: false }))
  phone.position.set(0.62, 0.42, 0.35); phone.rotation.set(0, -0.12, -0.27)
  phone.userData.dynamic = true
  g.add(phone)
  return g
}

const limb = (g, from, to, r1, r2, material) => {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a)
  const m = mesh(g, new THREE.CylinderGeometry(r2, r1, d.length(), 20), material)
  m.position.copy(a).addScaledVector(d, 0.5)
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())
  for (const [p, r] of [[a, r1], [b, r2]]) mesh(g, new THREE.SphereGeometry(r, 18, 12), material, p.x, p.y, p.z)
}

function bust(gender) {
  const g = new THREE.Group()
  const skin = flat('#8f5a38', { roughness: 0.6 }), hair = flat('#17110d', { roughness: 0.95 })
  const top = flat(gender === 'm' ? '#14151b' : '#2c3550', { roughness: 0.85 })
  const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(g, new THREE.SphereGeometry(r, 36, 24), m, x, y, z); o.scale.set(sx, sy, sz); return o }
  // الرأس ملتفت نحو الهاتف
  ball(0.46, skin, -0.5, 0.82, -0.25, 0.92, 1.08, 0.95)
  ball(0.1, skin, -0.07, 0.72, -0.4, 1.3, 0.9, 0.8) // الأنف
  ball(0.16, skin, -0.24, 0.52, -0.34, 1.1, 0.8, 0.9) // الذقن
  if (gender === 'm') {
    ball(0.47, hair, -0.57, 0.94, -0.16, 0.93, 1.02, 0.98)
    ball(0.11, skin, -0.4, 0.74, 0.2, 0.6, 1.15, 0.5) // الأذن
  } else {
    ball(0.52, top, -0.58, 0.92, -0.14, 0.96, 1.08, 1)
    limb(g, [-0.66, 0.7, -0.1], [-0.95, -0.55, 0], 0.38, 0.6, top)
  }
  limb(g, [-0.62, 0.5, -0.2], [-0.82, -0.3, 0], 0.21, 0.27, skin)
  ball(0.8, gender === 'm' ? skin : top, -0.95, -0.82, -0.05, 1.25, 0.78, 0.55)
  ball(0.86, top, -1, -1.65, 0, 1.12, 1.15, 0.62)
  if (gender === 'm') for (const [a, b] of [[[-1.55, -1, 0.3], [-1.18, -0.2, 0.12]], [[-0.4, -1.05, 0.34], [-0.55, -0.25, 0.14]]]) limb(g, a, b, 0.13, 0.09, top)
  // الذراع الممسكة بالهاتف
  const arm = gender === 'm' ? skin : top
  limb(g, [-0.18, -0.85, 0.1], [0.42, -2.05, 0.5], 0.29, 0.2, arm)
  limb(g, [0.42, -2.05, 0.5], [1.18, -0.95, 0.5], 0.19, 0.12, arm)
  ball(0.16, skin, 1.19, -0.78, 0.46, 0.9, 1.35, 0.6)
  limb(g, [1.16, -0.72, 0.5], [0.99, -0.22, 0.52], 0.075, 0.05, skin) // الإبهام
  return g
}

export function createScenes(scene) {
  const rooms = { bedroom: bedroom(), bed: bed(), alarms: alarms(), bus: busInside(), classroom: classroom(), study: study() }
  Object.values(rooms).forEach((g, i) => { bake(g); g.position.set(220 + i * 30, 0, 0); g.visible = false; scene.add(g) })
  let actors = [], current = null
  const views = {
    bedroom: { pos: [-0.3, 5.9, 8.8], look: [-0.9, 0.5, -1.1] },
    bed: { pos: [-0.25, 3.35, 5.7], look: [-0.1, 1.2, -0.1] },
    alarms: { pos: [0, 0.15, 6], look: [0, 0, 0] },
    bus: { pos: [0.1, 1.85, 3.55], look: [0, 1.45, 0] },
    classroom: { pos: [0.05, 1.75, 3.5], look: [0, 1.22, 0] },
    study: { pos: [0.1, 2.25, 3.75], look: [0, 1.12, 0.3] },
  }

  function show(name, look, pose, withSister) {
    hide()
    current = rooms[name]
    current.visible = true
    const put = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); current.add(o); actors.push(o); return o }
    let actor
    if (name === 'alarms') actor = put(bust(look.gender))
    else if (name === 'bed') {
      const asleep = pose === 'asleep'
      actor = put(hero(look, { outfit: 'home', pose: asleep ? 'rest' : 'phone', closed: asleep ? 1 : 0 }), 0.6, 0.7, 0.35)
      actor.rotation.set(0, -0.55, asleep ? -1.15 : -0.55)
      const pair = legs(current, look.gender === 'm' ? '#2b4770' : look.color); pair.position.x = -0.45; actors.push(pair)
    } else if (name === 'bus') {
      const standing = pose !== 'sit'
      actor = put(hero(look, { pose: standing ? 'strap' : 'rest', bag: true }), 0, standing ? 0.95 : 0.8, 0.7)
      if (standing) put(createPerson({ ...look, name: '' }), 0, 0, 0.6).children[0].scale.set(0.8, 0.75, 0.6)
    } else if (name === 'classroom') actor = put(hero(look, { pose: 'cheek', red: true }), 0, 0.62, 0.16)
    else if (name === 'study') actor = put(hero(look, { outfit: 'home', pose: 'write', tears: true }), 0, 0.6, 0.02)
    else {
      actor = put(createPerson({ ...look, name: '' }), 0.2, 0, 0.9)
      if (withSister) put(createChild(), -0.55, 0, 1.2)
    }
    const o = current.position, v = views[name]
    return { actor, pos: new THREE.Vector3(...v.pos).add(o), look: new THREE.Vector3(...v.look).add(o) }
  }
  function hide() {
    actors.forEach((a) => a.removeFromParent())
    actors = []
    if (current) current.visible = false
    current = null
  }
  // اهتزاز البيس
  const update = (t) => { if (current === rooms.bus) current.position.y = Math.sin(t * 11) * 0.012 }
  return { show, hide, update }
}
