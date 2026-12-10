// أدوات البناء المشتركة
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from './textures.js'

const materials = new Map()
const cached = (key, make) => materials.get(key) ?? materials.set(key, make()).get(key)
export const flat = (color, extra) => cached(color + JSON.stringify(extra ?? ''), () => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...extra }))
export const wall = (color) => cached('w' + color, () => new THREE.MeshStandardMaterial({ map: T.plaster(color), roughness: 0.95 }))

export function mesh(parent, geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? flat(material) : material)
  m.position.set(x, y, z)
  m.castShadow = true
  m.receiveShadow = true
  parent.add(m)
  return m
}
export const box = (p, w, h, d, m, x, y, z) => mesh(p, new THREE.BoxGeometry(w, h, d), m, x, y, z)
export const cyl = (p, r1, r2, h, m, x, y, z, seg = 10) => mesh(p, new THREE.CylinderGeometry(r1, r2, h, seg), m, x, y, z)

export function board(parent, title, subtitle, w, x, y, z, opts) {
  const s = mesh(parent, new THREE.PlaneGeometry(w, w * 0.3125), new THREE.MeshBasicMaterial({ map: T.sign(title, subtitle, opts), toneMapped: false }), x, y, z)
  s.castShadow = false
  return s
}

// كل ما لا يمكن اختراقه
export const SOLIDS = []
export const solid = (x, z, w, d = w) => SOLIDS.push({ x, z, w, d })

// الأبواب تنفتح حين يقترب أحد
export const DOORS = []
export function door(parent, wx, wz, x, z, w, h, color) {
  box(parent, w, h, 0.02, '#14100d', x, h / 2, z)
  const hinge = new THREE.Group()
  hinge.userData.dynamic = true
  hinge.position.set(x - w / 2, 0, z + 0.04)
  box(hinge, w, h, 0.06, flat(color, { metalness: 0.4, roughness: 0.55 }), w / 2, h / 2, 0)
  parent.add(hinge)
  DOORS.push({ hinge, x: wx, z: wz })
}

// بيت نواكشوطي: جدران جصية، سور سطح، نوافذ بقضبان، باب معدني
export function house(scene, x, z, w, h, d, color, { floors = 1, door: doorColor = '#2f5d62' } = {}) {
  const g = new THREE.Group()
  const height = h * floors
  box(g, w, height, d, wall(color), 0, height / 2, 0)
  for (const [bw, bd, bx, bz] of [[w, 0.2, 0, d / 2 - 0.1], [w, 0.2, 0, -d / 2 + 0.1], [0.2, d, w / 2 - 0.1, 0], [0.2, d, -w / 2 + 0.1, 0]])
    box(g, bw, 0.45, bd, wall(color), bx, height + 0.22, bz)
  door(g, x, z + d / 2, 0, d / 2 + 0.02, 1.1, 2.1, doorColor)
  solid(x, z, w, d)
  box(g, 1.35, 0.12, 0.35, '#b99c77', 0, 2.2, d / 2 + 0.1)
  for (let f = 0; f < floors; f++) for (const wx of [-w / 2 + 1, w / 2 - 1]) {
    const wy = 1.55 + f * h
    box(g, 1, 0.9, 0.06, flat('#2b3844', { roughness: 0.25, metalness: 0.3 }), wx, wy, d / 2 + 0.03)
    for (let i = -2; i <= 2; i++) box(g, 0.035, 0.9, 0.04, '#d8d2c4', wx + i * 0.2, wy, d / 2 + 0.09)
    box(g, 1.15, 0.08, 0.2, '#b99c77', wx, wy - 0.5, d / 2 + 0.1)
  }
  g.position.set(x, 0, z)
  scene.add(g)
  return g
}

// يدمج كل ما يتشارك الخامة في مجسم واحد حتى يبقى الرسم سريعاً على الهاتف
export function bake(root) {
  root.updateMatrixWorld(true)
  const inverse = root.matrixWorld.clone().invert()
  const groups = new Map(), old = []
  const visit = (o) => {
    if (o !== root && o.userData.dynamic) return
    if (o.isMesh && !o.isInstancedMesh && o.children.length === 0) {
      const key = o.material.uuid + o.castShadow
      const g = groups.get(key) ?? groups.set(key, { material: o.material, cast: o.castShadow, geos: [] }).get(key)
      const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
      geo.applyMatrix4(inverse.clone().multiply(o.matrixWorld))
      g.geos.push(geo)
      old.push(o)
    }
    o.children.forEach(visit)
  }
  visit(root)
  old.forEach((o) => o.removeFromParent())
  for (const { material, cast, geos } of groups.values()) {
    const merged = mergeGeometries(geos)
    if (!merged) continue
    const m = new THREE.Mesh(merged, material)
    m.castShadow = cast
    m.receiveShadow = true
    root.add(m)
  }
}
