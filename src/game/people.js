// شخصيات بنِسب بشرية (الطول ≈ 1.75) بالملحفة أو الدراعة
import * as THREE from 'three'
import * as T from './textures.js'
import { bake } from './kit.js'

export const MAN_COLORS = [
  { hex: '#eef0f8', name: 'أبيض' },
  { hex: '#b9d0f4', name: 'أزرق فاتح' },
  { hex: '#7ea3e4', name: 'أزرق' },
  { hex: '#3d66b8', name: 'أزرق غامق' },
]
export const WOMAN_COLORS = [
  { hex: '#8fc7ee', name: 'سماوي' },
  { hex: '#f2a7c0', name: 'وردي' },
  { hex: '#f6bd8b', name: 'خوخي' },
  { hex: '#9edcc6', name: 'نعناعي' },
  { hex: '#c5aee8', name: 'ليلكي' },
  { hex: '#f6e7a1', name: 'ليموني' },
]

const std = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.82, ...opts })
const SKIN = std({ color: '#9a6642', roughness: 0.62 })
const DARK = std({ color: '#17100b', roughness: 0.5 })
const LIPS = std({ color: '#7d3f36', roughness: 0.5 })
const SANDAL = std({ color: '#5a3a22' })
const TROUSERS = std({ color: '#c9d5ee' })
const NEIGHBOURS = new Map() // خامات مشتركة بين اللاعبين المتشابهين
const shared = (key, make) => NEIGHBOURS.get(key) ?? NEIGHBOURS.set(key, make()).get(key)

function add(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material)
  m.position.set(x, y, z)
  m.castShadow = true
  parent.add(m)
  return m
}

// سطح مقطعي بيضوي مع طيّات قماش: rings = [الارتفاع، نصف العرض، نصف العمق، قوة الطيّ، إزاحة z]
function drape(rings, folds = 9, seg = 64, phase = 0) {
  const pos = [], uv = [], idx = []
  const top = rings[0][0], bottom = rings[rings.length - 1][0]
  rings.forEach(([y, rx, rz, f = 0, dz = 0]) => {
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2
      const k = 1 + f * (Math.sin(a * folds + phase + y * 3) * 0.65 + Math.sin(a * (folds * 2 + 1) - y * 7) * 0.35)
      pos.push(Math.sin(a) * rx * k, y, Math.cos(a) * rz * k + dz)
      uv.push(i / seg, (y - bottom) / (top - bottom))
    }
  })
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < seg; i++) {
    const a = r * (seg + 1) + i, b = a + seg + 1
    idx.push(a, b, a + 1, b, b + 1, a + 1)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function head(parent) {
  const h = new THREE.Group()
  h.position.y = 1.6
  add(h, new THREE.SphereGeometry(0.115, 32, 24), SKIN).scale.set(0.92, 1.14, 0.98)
  add(h, new THREE.CylinderGeometry(0.048, 0.056, 0.12, 16), SKIN, 0, -0.14, -0.005)
  for (const s of [-1, 1]) {
    add(h, new THREE.SphereGeometry(0.019, 12, 10), std({ color: '#efe8e0', roughness: 0.3 }), s * 0.037, 0.012, 0.094).scale.set(1.25, 0.65, 0.7)
    add(h, new THREE.SphereGeometry(0.01, 10, 8), DARK, s * 0.037, 0.012, 0.108)
    const brow = add(h, new THREE.CapsuleGeometry(0.005, 0.034, 3, 6), DARK, s * 0.04, 0.042, 0.104)
    brow.rotation.z = Math.PI / 2 - s * 0.12
  }
  add(h, new THREE.ConeGeometry(0.017, 0.055, 10), SKIN, 0, -0.016, 0.111).rotation.x = -0.18
  add(h, new THREE.CapsuleGeometry(0.008, 0.032, 3, 8), LIPS, 0, -0.06, 0.099).rotation.z = Math.PI / 2
  parent.add(h)
  return h
}

function limb(parent, from, to, r1, r2, material) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to)
  const m = add(parent, new THREE.CylinderGeometry(r2, r1, a.distanceTo(b), 12), material)
  m.position.copy(a).add(b).multiplyScalar(0.5)
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize())
  return m
}

function feet(parent) {
  return [-1, 1].map((s) => {
    const leg = new THREE.Group()
    leg.position.set(s * 0.1, 0.55, 0)
    limb(leg, [0, 0, 0], [0, -0.5, 0], 0.05, 0.075, TROUSERS)
    add(leg, new THREE.CapsuleGeometry(0.048, 0.14, 4, 10), SKIN, 0, -0.51, 0.06).rotation.x = Math.PI / 2
    add(leg, new THREE.BoxGeometry(0.11, 0.03, 0.27), SANDAL, 0, -0.545, 0.06)
    parent.add(leg)
    return leg
  })
}

function melhfaBody(body, color, pattern) {
  const cloth = shared(`f${color}${pattern}`, () => std({ map: T.melhfa(color, pattern), side: THREE.DoubleSide, roughness: 0.7 }))
  // الجسم: ثوب واحد ملفوف من الكتف إلى الكعب
  add(body, drape([
    [1.46, 0.07, 0.06], [1.4, 0.2, 0.12, 0.02], [1.28, 0.245, 0.15, 0.05], [1.08, 0.21, 0.15, 0.09],
    [0.9, 0.235, 0.17, 0.1], [0.6, 0.25, 0.18, 0.13], [0.3, 0.265, 0.2, 0.15], [0.07, 0.29, 0.225, 0.17],
  ], 8), cloth)
  // غطاء الرأس: يلف الرأس ويترك الوجه ظاهراً ثم ينسدل على الكتفين
  const hood = new THREE.SphereGeometry(0.146, 40, 30, Math.PI * 0.82, Math.PI * 1.36, 0, Math.PI * 0.82)
  add(body, hood, cloth, 0, 1.615, -0.012).scale.set(1, 1.14, 1.04)
  add(body, new THREE.SphereGeometry(0.148, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.27), cloth, 0, 1.628, -0.008).scale.set(1, 1.14, 1.04)
  add(body, drape([
    [1.55, 0.125, 0.1, 0.03, -0.035], [1.46, 0.17, 0.12, 0.06, -0.03], [1.36, 0.27, 0.165, 0.07, -0.015], [1.14, 0.265, 0.175, 0.11, -0.02],
  ], 7, 64, 2), cloth).scale.z = 0.98
  // الساعدان
  for (const s of [-1, 1]) {
    limb(body, [s * 0.22, 1.2, 0], [s * 0.285, 0.92, 0.03], 0.05, 0.075, cloth)
    limb(body, [s * 0.285, 0.93, 0.03], [s * 0.3, 0.75, 0.07], 0.022, 0.03, SKIN)
    add(body, new THREE.SphereGeometry(0.032, 12, 10), SKIN, s * 0.302, 0.72, 0.075).scale.set(0.8, 1.3, 0.8)
  }
}

function daraaBody(body, h, color) {
  const cloth = shared(`m${color}`, () => std({ map: T.daraaCloth(color, 1.47, 0.1), side: THREE.DoubleSide, roughness: 0.44, metalness: 0.04 }))
  const shirt = shared(`s${color}`, () => std({ color: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.25), roughness: 0.6 }))
  // مستطيل عريض جداً يصل المرفقين ويتدلى إلى الكعبين، وطياته على الجانبين
  add(body, drape([
    [1.47, 0.085, 0.075], [1.445, 0.22, 0.11], [1.39, 0.39, 0.115, 0.01], [1.25, 0.54, 0.125, 0.04],
    [1.02, 0.6, 0.14, 0.08], [0.75, 0.56, 0.15, 0.11], [0.45, 0.52, 0.16, 0.11], [0.1, 0.5, 0.175, 0.12],
  ], 7, 96), cloth)
  // طبقة الكمّ المطوية فوق كل كتف
  for (const s of [-1, 1]) {
    const fold = add(body, drape([[1.44, 0.03, 0.06], [1.3, 0.12, 0.13, 0.08], [1.02, 0.14, 0.15, 0.14], [0.78, 0.05, 0.1, 0.12]], 3, 32, s), shared(`k${color}`, () => std({ color, side: THREE.DoubleSide, roughness: 0.42 })), s * 0.4, 0, 0)
    fold.rotation.z = s * 0.06
    limb(body, [s * 0.47, 1.18, 0.04], [s * 0.59, 0.95, 0.11], 0.04, 0.062, shirt)
    limb(body, [s * 0.59, 0.96, 0.11], [s * 0.6, 0.78, 0.16], 0.022, 0.03, SKIN)
    add(body, new THREE.SphereGeometry(0.036, 12, 10), SKIN, s * 0.601, 0.745, 0.17).scale.set(0.8, 1.35, 0.8)
  }
  // ياقة القميص
  add(body, new THREE.TorusGeometry(0.062, 0.016, 10, 32), shirt, 0, 1.47, 0).rotation.x = Math.PI / 2 + 0.2

  // الشعر واللحية القصيرة
  add(h, new THREE.SphereGeometry(0.12, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.42), DARK, 0, 0.012, -0.008).scale.set(0.95, 1.14, 1)
  add(h, new THREE.SphereGeometry(0.103, 24, 14, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.69, Math.PI * 0.2), DARK, 0, -0.004, 0.006).scale.set(0.96, 1.14, 1.03)
}

// يغيّر لون البشرة أو الشيب دون بناء الشخصية من جديد
const GREY = std({ color: '#b9b6b0' })
function retint(root, skin, elder) {
  const tone = skin && shared('skin' + skin, () => std({ color: skin, roughness: 0.62 }))
  root.traverse((o) => {
    if (tone && o.material === SKIN) o.material = tone
    if (elder && o.material === DARK && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius > 0.05) o.material = GREY
  })
}
// دمج أجزاء الشخصية حتى لا يثقل الزحام على الهاتف
function pack(body, legs) {
  legs.forEach((l) => { l.userData.dynamic = true; bake(l) })
  bake(body)
}

export function createPerson({ gender, color, pattern, name, skin, elder }) {
  const g = new THREE.Group()
  const body = new THREE.Group()
  const h = head(body)
  const legs = feet(body)
  const list = gender === 'm' ? MAN_COLORS : WOMAN_COLORS
  const safe = list.some((c) => c.hex === color) ? color : list[0].hex
  if (gender === 'm') daraaBody(body, h, safe)
  else melhfaBody(body, safe, pattern)
  retint(body, skin, elder)
  pack(body, legs)
  g.add(body)
  if (name) g.add(nameTag(name))
  g.userData = { body, legs }
  return g
}

function nameTag(text) {
  const c = document.createElement('canvas')
  c.width = 384; c.height = 80
  const x = c.getContext('2d')
  x.font = '600 38px "IBM Plex Sans Arabic", system-ui, sans-serif'
  const w = Math.min(370, x.measureText(text).width + 44)
  x.fillStyle = 'rgba(20,20,22,.55)'
  x.beginPath(); x.roundRect(192 - w / 2, 10, w, 60, 30); x.fill()
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'
  x.fillText(text, 192, 41, 340)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }))
  s.scale.set(1.5, 0.31, 1)
  s.position.y = 2.02
  s.renderOrder = 10
  return s
}

// الأخت الصغيرة: مريول مدرسي وضفيرتان وحقيبة (ليست من خيارات اللاعب)
export function createChild(dress = '#3f7fc4') {
  const g = new THREE.Group(), body = new THREE.Group()
  const smock = shared('smock' + dress, () => std({ color: dress, side: THREE.DoubleSide }))
  const white = shared('white', () => std({ color: '#f4f2ec' }))
  const bag = shared('bag', () => std({ color: '#e0567a' }))
  const h = head(body)
  h.position.y = 0.98
  h.scale.setScalar(0.92)
  add(h, new THREE.SphereGeometry(0.124, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), DARK, 0, 0.014, -0.012).scale.set(0.95, 1.14, 1.02)
  for (const s of [-1, 1]) {
    add(h, new THREE.CapsuleGeometry(0.027, 0.15, 4, 8), DARK, s * 0.12, -0.09, -0.02).rotation.z = s * 0.3
    add(h, new THREE.SphereGeometry(0.025, 10, 8), bag, s * 0.145, -0.17, -0.02)
  }
  add(body, drape([[0.86, 0.06, 0.05], [0.82, 0.14, 0.09], [0.66, 0.125, 0.09, 0.02], [0.34, 0.22, 0.17, 0.08]], 8), smock)
  add(body, new THREE.TorusGeometry(0.065, 0.016, 8, 24), white, 0, 0.84, 0).rotation.x = Math.PI / 2
  add(body, new THREE.BoxGeometry(0.2, 0.25, 0.11), bag, 0, 0.68, -0.14)
  for (const s of [-1, 1]) limb(body, [s * 0.14, 0.78, 0], [s * 0.2, 0.52, 0.03], 0.024, 0.032, SKIN)
  const legs = [-1, 1].map((s) => {
    const leg = new THREE.Group()
    leg.position.set(s * 0.065, 0.36, 0)
    limb(leg, [0, 0, 0], [0, -0.3, 0], 0.03, 0.042, SKIN)
    limb(leg, [0, -0.2, 0], [0, -0.32, 0], 0.032, 0.036, white)
    add(leg, new THREE.CapsuleGeometry(0.036, 0.08, 4, 8), DARK, 0, -0.325, 0.035).rotation.x = Math.PI / 2
    body.add(leg)
    return leg
  })
  pack(body, legs)
  g.add(body)
  g.userData = { body, legs, child: true }
  return g
}

// مشي هادئ نحو الهدف، تعيد true عند الوصول
export function stepTowards(person, target, speed, dt, t) {
  const dx = target.x - person.position.x, dz = target.z - person.position.z
  const d = Math.hypot(dx, dz)
  const { body, legs } = person.userData
  if (d < 0.1) {
    body.position.y = 0; body.rotation.z = 0
    legs.forEach((l) => (l.rotation.x = 0))
    return true
  }
  const s = Math.min(d, speed * dt)
  person.position.x += (dx / d) * s
  person.position.z += (dz / d) * s
  const turn = Math.atan2(dx, dz) - body.rotation.y
  body.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 10)
  const phase = t * speed * 2.3
  legs[0].rotation.x = Math.sin(phase) * 0.45
  legs[1].rotation.x = -Math.sin(phase) * 0.45
  body.position.y = Math.abs(Math.cos(phase)) * 0.025
  body.rotation.z = Math.sin(phase) * 0.018
  return false
}
