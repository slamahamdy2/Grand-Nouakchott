// نواكشوط: رمل، بيوت مسطحة السطوح، خيمة، سوق، محطة، المعهد
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import * as T from './textures.js'
import { createPerson, MAN_COLORS } from './people.js'
import { mesh, box, cyl, flat, wall, board, house, solid, door, bake } from './kit.js'
import { createCity } from './city.js'
export { SOLIDS, DOORS } from './kit.js'

// المكان الذي يقف فيه اللاعب
export const PLACES = {
  home:   { x: -24, z: 14.6 },
  school: { x: -24, z: -10 },
  bus:    { x: -4,  z: 3 },
  uni:    { x: 24,  z: -17 },
  market: { x: 22,  z: 14.4 },
  tent:   { x: 0,   z: 17.6 },
}
export const BUS_LANE = 6

// المعهد العالي للرقمنة: جدران وردية، أسطح خضراء، أشرطة نوافذ بيضاء، ومظلة المدخل
function institute(scene) {
  const x = PLACES.uni.x, z = -12 // موضع المبنى ثابت، واللاعب يقف أمام بابه
  const g = new THREE.Group()
  const pink = wall('#d99a86'), white = wall('#f4f1ea'), green = '#4f8f6a', glass = flat('#2d4250', { metalness: 0.6, roughness: 0.15 })
  const block = (w, h, d, bx, bz) => { box(g, w, h, d, pink, bx, h / 2, bz); box(g, w + 0.25, 0.2, d + 0.25, green, bx, h + 0.1, bz); box(g, w + 0.3, 0.14, d + 0.3, white, bx, h - 0.05, bz) }
  block(14, 5.4, 5, 0, -5.5)
  block(4.6, 5.6, 3.2, -4.8, -3.9)
  block(4.6, 5.6, 3.2, 4.8, -3.9)
  // الجناح الأيسر: أشرطة بيضاء ونوافذ متتابعة
  for (const y of [1.15, 2.75, 4.35]) {
    box(g, 4.4, 0.62, 0.05, white, -4.8, y, -2.28)
    for (let k = 0; k < 8; k++) box(g, 0.32, 0.46, 0.06, glass, -6.75 + k * 0.55, y, -2.27)
  }
  // الجناح الأيمن: نوافذ طولية ونهاية بيضاء
  for (let k = 0; k < 7; k++) for (const [y, h] of [[1.6, 1.9], [4, 1.9]]) { box(g, 0.34, h, 0.05, white, 3 + k * 0.5, y, -2.28); box(g, 0.2, h - 0.2, 0.06, glass, 3 + k * 0.5, y, -2.27) }
  box(g, 0.5, 5.6, 3.3, white, 7.1, 2.8, -3.9)
  // المدخل ومظلته وأعمدته واسمه
  box(g, 4.4, 3, 0.06, glass, 0, 1.5, -2.97)
  for (let k = -4; k <= 4; k++) box(g, 0.05, 3, 0.05, '#c9ced3', k * 0.55, 1.5, -2.92)
  door(g, x, z - 5.8, 0, -2.88, 1.9, 2.7, '#27333d')
  box(g, 5.6, 0.75, 1.5, white, 0, 4.25, -2.25)
  box(g, 5.8, 0.16, 1.7, green, 0, 4.72, -2.25)
  board(g, 'المعهد العالي للرقمنة', 'Institut Supérieur du Numérique', 3.4, 0, 4.25, -1.48, { accent: '#2f7d55' })
  for (const sx of [-2.45, -1.55, 1.55, 2.45]) cyl(g, 0.1, 0.1, 3.9, white, sx, 1.95, -1.75, 14)
  // السور الأبيض
  for (const sx of [-8, -4.5, 4.5, 8]) box(g, 0.42, 1.6, 0.42, white, sx, 0.8, 0.2)
  for (const sx of [-6.25, 6.25]) { box(g, 3.2, 0.35, 0.18, white, sx, 0.18, 0.2); for (let k = -5; k <= 5; k++) box(g, 0.05, 1, 0.05, '#2b3036', sx + k * 0.28, 0.85, 0.2) }
  g.position.set(x, 0, z - 3.5)
  scene.add(g)
  solid(x, z - 9, 14.4, 5.2)
  for (const dx of [-4.8, 4.8]) solid(x + dx, z - 7.4, 4.8, 3.4)
  for (const dx of [-2.45, -1.55, 1.55, 2.45]) solid(x + dx, z - 5.25, 0.2)
  for (const sx of [-8, -4.5, 4.5, 8]) solid(x + sx, z - 3.3, 0.5)
  for (const sx of [-6.25, 6.25]) solid(x + sx, z - 3.3, 3.2, 0.2)
  // مظلة المواقف الزرقاء
  for (let k = 0; k < 4; k++) {
    const sx = x - 7.6 + k * 1.5
    cyl(scene, 0.05, 0.05, 1.9, '#d8d8d4', sx, 0.95, z - 1.6); solid(sx, z - 1.6, 0.12)
  }
  box(scene, 5.4, 0.1, 1.5, '#1d62c9', x - 5.35, 1.95, z - 1.2)
}

function school(scene) {
  const { x, z } = PLACES.school
  const h = house(scene, x, z - 3, 9, 3.2, 4, '#e9cf9a', { door: '#1f6f8b' })
  board(h, 'المدرسة الأساسية', 'نواكشوط', 2.8, 0, 2.95, 2.05, { accent: '#b0452f' })
  // العلم
  solid(x - 5.6, z - 1.5, 0.14)
  cyl(scene, 0.04, 0.05, 5, '#c9c9c9', x - 5.6, 2.5, z - 1.5)
  box(scene, 1.4, 0.85, 0.03, '#0f7a3d', x - 4.9, 4.5, z - 1.5)
  for (const y of [4.88, 4.12]) box(scene, 1.4, 0.12, 0.04, '#c8102e', x - 4.9, y, z - 1.5)
  mesh(scene, new THREE.TorusGeometry(0.22, 0.045, 8, 24, Math.PI), '#ffc400', x - 4.9, 4.55, z - 1.46).rotation.z = Math.PI
}

function khaima(scene) {
  const { x, z } = PLACES.tent
  const g = new THREE.Group()
  // سقف مشدود بقمة عالية وأطراف مرفوعة على أعمدة
  const geo = new THREE.PlaneGeometry(8, 6, 40, 30)
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) / 4, v = p.getY(i) / 3
    const r = Math.max(Math.abs(u), Math.abs(v))
    const corner = Math.pow(Math.abs(u * v), 3) * -0.45
    p.setZ(i, 1.75 + Math.pow(1 - r, 1.5) * 2 + corner - Math.sin(r * Math.PI) * 0.12)
  }
  geo.rotateX(-Math.PI / 2)
  geo.computeVertexNormals()
  // خلف نقطة الوقوف حتى لا تحجب اللاعب
  mesh(g, geo, flat('#f3eee2', { side: THREE.DoubleSide, roughness: 1 }), 0, 0, -0.6)
  for (const [px, pz, ph] of [[0, -0.6, 3.75], [-4, -3.6, 1.35], [4, -3.6, 1.35], [-4, 2.4, 1.35], [4, 2.4, 1.35]])
    cyl(g, 0.05, 0.07, ph, '#6b4a2c', px, ph / 2, pz)
  box(g, 8, 1.5, 0.05, flat('#a8433a', { side: THREE.DoubleSide }), 0, 0.75, -3.55)
  for (const sx of [-4, 4]) box(g, 0.05, 1.35, 6, flat('#a8433a', { side: THREE.DoubleSide }), sx, 0.68, -0.6)
  const oz = z - 4.4
  solid(x, oz - 3.55, 8, 0.1); solid(x - 4, oz - 0.6, 0.15, 6); solid(x + 4, oz - 0.6, 0.15, 6); solid(x, oz - 0.6, 0.14)
  for (const cx of [-2.2, -1.2, 2.1]) solid(x + cx, oz + 1.1, 1, 0.4)
  solid(x + 1.6, oz + 2.9, 1.1)
  const rug = mesh(g, new THREE.PlaneGeometry(6.6, 4.6), new THREE.MeshStandardMaterial({ map: T.carpet(), roughness: 1 }), 0, 0.03, 2.7)
  rug.rotation.x = -Math.PI / 2
  rug.castShadow = false
  // وسائد وطبق الأتاي
  for (const [cx, c] of [[-2.2, '#2d3a55'], [-1.2, '#8c2f27'], [2.1, '#c58a35']]) mesh(g, new THREE.CapsuleGeometry(0.2, 0.65, 4, 12), c, cx, 0.25, 1.1).rotation.z = Math.PI / 2
  const silver = flat('#d7dadd', { metalness: 0.9, roughness: 0.25 })
  cyl(g, 0.55, 0.55, 0.05, silver, 1.6, 0.18, 2.9, 32)
  cyl(g, 0.1, 0.15, 0.24, silver, 1.75, 0.33, 2.8, 20)
  mesh(g, new THREE.ConeGeometry(0.1, 0.1, 20), silver, 1.75, 0.5, 2.8)
  for (const [cx, cz] of [[1.35, 3.05], [1.5, 3.15], [1.65, 3.18]]) cyl(g, 0.045, 0.035, 0.1, flat('#8a5a1c', { roughness: 0.15 }), cx, 0.26, cz, 12)
  g.position.set(x, 0, z - 4.4)
  scene.add(g)
}

function market(scene) {
  const { x, z } = PLACES.market
  const fabrics = [['#1f2a5c', 'dots'], ['#7a1f3d', 'stripes'], ['#14665a', 'dots'], ['#c4661f', 'stripes']]
  const cloths = fabrics.map((f) => new THREE.MeshStandardMaterial({ map: T.melhfa(...f), roughness: 0.8 }))
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group()
    box(g, 2.5, 0.85, 1.1, '#7a5636', 0, 0.43, 0)
    for (const sx of [-1.25, 1.25]) for (const sz of [-0.7, 0.7]) cyl(g, 0.05, 0.05, 2.6, '#6b4a2c', sx, 1.3, sz)
    box(g, 2.9, 0.07, 1.9, ['#b5483a', '#2f6f8f', '#c9963b', '#5d7f4a'][i], 0, 2.62, 0.1).rotation.x = 0.12
    if (i % 2) for (let j = 0; j < 14; j++) mesh(g, new THREE.SphereGeometry(0.14, 12, 8), ['#c0392b', '#e0872b', '#5a8f3d', '#d9b45b'][j % 4], -1 + (j % 7) * 0.33, 0.98, j < 7 ? -0.18 : 0.22)
    else for (let j = 0; j < 4; j++) box(g, 0.5, 1.35, 0.04, cloths[(i + j) % 4], -0.85 + j * 0.57, 1.65, -0.72)
    g.position.set(x - 4.8 + i * 3.2, 0, z - 3)
    solid(x - 4.8 + i * 3.2, z - 3, 2.8, 1.5)
    scene.add(g)
  }
  board(scene, 'سوق العاصمة', null, 3, x, 3.5, z - 3.6, { accent: '#b0452f' })
}

function busStop(scene) {
  const { x, z } = PLACES.bus
  const g = new THREE.Group()
  box(g, 4.6, 0.18, 1.8, wall('#d9d2c2'), 0, 2.65, -1.5)
  for (const sx of [-2.1, 2.1]) cyl(g, 0.08, 0.08, 2.6, '#6c747a', sx, 1.3, -2.2)
  box(g, 4.4, 1.5, 0.12, wall('#cfc6b2'), 0, 0.95, -2.3)
  box(g, 3.8, 0.12, 0.5, '#8a8378', 0, 0.55, -1.9)
  solid(x, z - 2.1, 4.4, 0.8); solid(x + 3, z + 0.2, 0.12)
  cyl(g, 0.05, 0.05, 2.8, '#6c747a', 3, 1.4, 0.2)
  board(g, 'موقف البيس', 'خط الجامعة', 1.9, 3, 2.85, 0.22, { accent: '#1b66b1' })
  g.position.set(x, 0, z)
  scene.add(g)
}

// البيس: حافلة صغيرة بيضاء قديمة كالتي تملأ شوارع العاصمة (مقدمتها نحو +x)
export function createBus() {
  const g = new THREE.Group()
  const white = flat('#f4f5f3', { roughness: 0.35, metalness: 0.2 }), teal = flat('#128f8b', { roughness: 0.4, metalness: 0.2 })
  const black = flat('#101417', { roughness: 0.12, metalness: 0.6 })
  box(g, 6.6, 2, 2, white, 0, 1.5, 0)
  box(g, 6.7, 0.16, 2.08, teal, 0, 2.5, 0)
  box(g, 6.4, 0.1, 1.9, white, 0, 2.62, 0)
  for (const x of [-1.9, 1.7]) box(g, 0.7, 0.12, 0.9, white, x, 2.72, 0)
  for (const s of [-1, 1]) {
    const z = s * 1.01
    box(g, 6.1, 0.95, 0.02, black, 0.05, 1.92, z)
    for (let x = -2.4; x <= 2.4; x += 0.8) box(g, 0.035, 0.95, 0.03, '#2b3136', x, 1.92, z)
    box(g, 0.28, 1.95, 0.03, teal, -3.17, 1.5, z)
    // الباب الأوسط المزدوج وباب السائق
    for (const [x, width] of [[0.25, 0.9], [2.85, 0.6]]) {
      box(g, width, 1.85, 0.04, black, x, 1.45, z)
      box(g, 0.03, 1.85, 0.05, '#c9a23c', x, 1.45, z)
    }
    // الخطوط الموجية
    for (const [color, y, from, to, rise] of [['#1aa6a0', 1.2, -3.2, -0.2, 0.22], ['#1f7a4a', 1.02, -3.2, -0.2, 0.2], ['#e2b93b', 0.88, -1.3, -0.2, 0.1], ['#1aa6a0', 1.18, 0.7, 2.5, -0.3]]) {
      const parts = 10, step = (to - from) / parts
      const at = (t) => y + Math.sin(t * Math.PI) * rise
      for (let k = 0; k < parts; k++) {
        const y1 = at(k / parts), y2 = at((k + 1) / parts)
        box(g, Math.hypot(step, y2 - y1) + 0.02, 0.08, 0.02, color, from + step * (k + 0.5), (y1 + y2) / 2, z + s * 0.005).rotation.z = Math.atan2(y2 - y1, step)
      }
    }
    for (let k = 0; k < 6; k++) box(g, 0.06, 0.4, 0.02, '#9aa0a4', -2.95 + k * 0.11, 0.78, z + s * 0.006)
    box(g, 0.06, 0.34, 0.14, black, 3.42, 1.95, s * 1.14) // المرآة
    box(g, 0.2, 0.04, 0.04, black, 3.34, 2.15, s * 1.08)
  }
  box(g, 0.02, 1.15, 1.8, black, 3.31, 1.85, 0)
  box(g, 0.02, 0.5, 1.6, black, -3.31, 2.05, 0)
  box(g, 0.12, 0.22, 2.04, '#33363a', 3.32, 0.62, 0)
  for (const z of [-0.7, 0.7]) box(g, 0.05, 0.14, 0.28, flat('#fff6c8', { emissive: '#6b5b1a' }), 3.38, 0.82, z)
  for (const x of [-2.1, 2]) for (const z of [-0.95, 0.95]) {
    cyl(g, 0.5, 0.5, 0.3, '#17181a', x, 0.5, z, 24).rotation.x = Math.PI / 2
    cyl(g, 0.24, 0.24, 0.32, flat('#5b6065', { metalness: 0.8, roughness: 0.4 }), x, 0.5, z, 16).rotation.x = Math.PI / 2
  }
  return g
}

function palm(scene, x, z, s = 1) {
  const g = new THREE.Group()
  solid(x, z, 0.4 * s)
  for (let i = 0; i < 8; i++) cyl(g, 0.14 - i * 0.006, 0.17 - i * 0.006, 0.45, i % 2 ? '#7a5a3a' : '#6d4f33', Math.sin(i / 5) * 0.12, 0.22 + i * 0.43, 0)
  const leafMat = flat('#5c7a3a', { side: THREE.DoubleSide })
  for (let i = 0; i < 11; i++) {
    const geo = new THREE.PlaneGeometry(0.55, 2.1, 1, 8)
    const p = geo.attributes.position
    for (let v = 0; v < p.count; v++) {
      const t = (p.getY(v) + 1.05) / 2.1
      p.setXYZ(v, p.getX(v) * Math.sin(Math.PI * Math.min(0.95, t + 0.05)), 0.7 * t - 1.15 * t * t, t * 2)
    }
    geo.computeVertexNormals()
    mesh(g, geo, leafMat, 0.12, 3.5, 0).rotation.y = (i / 11) * Math.PI * 2
  }
  g.position.set(x, 0, z)
  g.scale.setScalar(s)
  scene.add(g)
}

function streetDetails(scene) {
  // أعمدة الكهرباء وأسلاكها
  for (const z of [10, -2.6]) {
    const xs = [-34, -20, -9, 8, 19, 33]
    for (const x of xs) { solid(x, z, 0.2); cyl(scene, 0.07, 0.11, 6, '#8d857a', x, 3, z); box(scene, 0.08, 0.08, 1.1, '#5b544b', x, 5.8, z) }
    for (let i = 0; i < xs.length - 1; i++) for (const off of [-0.45, 0.45]) {
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(xs[i], 5.85, z + off), new THREE.Vector3((xs[i] + xs[i + 1]) / 2, 5.25, z + off), new THREE.Vector3(xs[i + 1], 5.85, z + off))
      mesh(scene, new THREE.TubeGeometry(curve, 14, 0.012, 4), '#2b2b2b').castShadow = false
    }
  }
  // المسجد بمئذنته
  solid(3, -20, 7, 6); solid(7.6, -18, 1.5)
  box(scene, 7, 3.6, 6, wall('#f0e9da'), 3, 1.8, -20)
  mesh(scene, new THREE.SphereGeometry(1.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), '#2f7d5b', 3, 3.6, -20)
  box(scene, 1.5, 10, 1.5, wall('#f5f0e4'), 7.6, 5, -18)
  box(scene, 2.1, 0.3, 2.1, '#2f7d5b', 7.6, 8.2, -18)
  mesh(scene, new THREE.ConeGeometry(0.85, 1.4, 4), '#2f7d5b', 7.6, 10.7, -18).rotation.y = Math.PI / 4
  // أحياء في الخلفية
  const tones = ['#e6d3b0', '#efe6d3', '#d9b98e', '#cfa97c', '#f3efe4', '#c9a183']
  let s = 5
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  for (let x = -54; x <= 54; x += 8.5) for (const z of [-30, -41])
    house(scene, x + rnd() * 2, z + rnd() * 3, 4 + rnd() * 2.5, 3, 4 + rnd() * 2, tones[Math.floor(rnd() * tones.length)], { floors: rnd() > 0.6 ? 2 : 1 })
  for (const [x, z, c] of [[-10, -13, 1], [-12, 18, 2], [29, 22, 0]]) house(scene, x, z, 5, 3, 4, tones[c])
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#d9d4c6')
  scene.fog = new THREE.Fog('#d9d4c6', 38, 95) // غبار الأفق
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environmentIntensity = 0.35
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 500)

  scene.add(new THREE.HemisphereLight('#e8eefc', '#b9966a', 0.9))
  const sun = new THREE.DirectionalLight('#ffe9c4', 2.6)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.02
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, far: 80 })
  scene.add(sun, sun.target)

  const ground = mesh(scene, new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ map: T.sand(), roughness: 1 }))
  ground.rotation.x = -Math.PI / 2
  ground.castShadow = false

  const road = (len, width, x, z, vertical) => {
    const r = mesh(scene, new THREE.PlaneGeometry(len, width), new THREE.MeshStandardMaterial({ map: T.asphalt(len / 5, 1), roughness: 1 }), x, vertical ? 0.015 : 0.02, z)
    r.rotation.set(-Math.PI / 2, 0, vertical ? Math.PI / 2 : 0)
    r.castShadow = false
  }
  road(150, 4.2, 0, BUS_LANE); road(150, 3.4, 0, -6); road(150, 3.8, 0, 35); road(150, 4, 0, 51); road(72, 3.4, 12, 16, true); road(72, 3.4, -17, 16, true)

  house(scene, PLACES.home.x, PLACES.home.z - 3.4, 6.5, 3.1, 4, '#e3c294', { door: '#6b3f2a' })
  board(scene, 'منزل العائلة', null, 2, PLACES.home.x, 2.75, PLACES.home.z - 1.34)
  school(scene); busStop(scene); institute(scene); market(scene); khaima(scene)
  streetDetails(scene)
  const city = createCity(scene, { market: PLACES.market, bus: PLACES.bus })
  for (const [x, z, s] of [[-29, 18, 1.1], [-14, -16, 1], [5, -11, 0.9], [16, -3, 1], [-7, 21, 1.15], [7, 21, 1], [29, 3, 1.05], [30, -10, 0.9]]) palm(scene, x, z, s)

  bake(scene) // دمج كل الثابت
  const update = city.start()

  // حلقة تحدد وجهتك
  const marker = new THREE.Group()
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.85, 1.05, 48), new THREE.MeshBasicMaterial({ color: '#0a84ff', side: THREE.DoubleSide, toneMapped: false }))
  ring.rotation.x = -Math.PI / 2
  ring.position.y = 0.06
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 3.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#0a84ff', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }))
  beam.position.y = 1.7
  marker.add(ring, beam)
  marker.visible = false
  scene.add(marker)

  function resize() {
    renderer.setSize(innerWidth, innerHeight)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize)
  resize()

  const ray = new THREE.Raycaster()
  const pickGround = (e) => {
    ray.setFromCamera(new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1), camera)
    const hit = ray.intersectObject(ground)[0]
    return hit ? { x: THREE.MathUtils.clamp(hit.point.x, -56, 56), z: THREE.MathUtils.clamp(hit.point.z, -18, 49) } : null
  }
  const follow = (p) => { sun.position.set(p.x + 14, 24, p.z + 12); sun.target.position.set(p.x, 0, p.z) }

  return { renderer, scene, camera, marker, pickGround, follow, update }
}
