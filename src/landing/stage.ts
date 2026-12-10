// مسرح ثلاثي الأبعاد واحد خلف الصفحة كلها: المدينة والمشاهد الداخلية
import * as THREE from 'three'
import { createWorld } from '../game/world.js'
import { createScenes } from '../game/scenes.js'
import { createNav } from '../game/nav.js'
import { SOLIDS } from '../game/kit.js'
import { createPerson, MAN_COLORS } from '../game/people.js'

export const SCENES = [
  { id: 'bed', room: ['bed', 'phone'], tag: 'THE DAILY ROUTINE', title: 'غرفة الفوضى', text: 'جبل من الملابس، وأنت والهاتف.' },
  { id: 'alarms', room: ['alarms'], tag: 'THE ALARMS', title: 'ستة منبهات فائتة', text: 'اضغط المنبه لتشغّله أو توقفه.' },
  { id: 'study', room: ['study'], tag: 'THE STUDY NIGHT', title: 'مراجعة بالدموع', text: 'دفتر وآلة حاسبة وامتحان غداً.' },
  { id: 'class', room: ['classroom', 'sit'], tag: 'THE UNIVERSITY', title: 'قاوم النعاس', text: 'المحاضرة طويلة وعيناك أثقل.' },
  { id: 'bus', room: ['bus', 'stand'], tag: 'THE BUS EXPERIENCE', title: 'البيس المزدحم', text: 'تمسّك جيداً.' },
  { id: 'home', room: ['bedroom', 'stand'], tag: 'HOME', title: 'المنزل', text: 'سرير وتسريحة وطاولة.' },
  { id: 'campus', view: [[33, 8, -4], [23, 2, -19]], tag: 'THE CAMPUS', title: 'المعهد العالي للرقمنة', text: 'SupNum كما تعرفه.' },
  { id: 'market', view: [[31, 6.5, 27], [21, 1, 15]], tag: 'THE MARKET', title: 'سوق العاصمة', text: 'فاوض قبل أن تدفع.' },
  { id: 'city', view: [[-6, 17, 34], [-2, 0, 2]], tag: 'THE CITY', title: 'المدينة', text: 'سيارات وعربات ومارة.' },
  { id: 'night', view: [[14, 9, 22], [0, 1, -2]], night: true, tag: 'THE NIGHT LIFE', title: 'نواكشوط ليلاً', text: 'أضواء الشارع والسماء.' },
]

export async function createStage(canvas: HTMLCanvasElement) {
  await Promise.race([document.fonts.load('700 40px "IBM Plex Sans Arabic"', 'نواكشوط'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {})
  const world: any = createWorld(canvas)
  const scenes: any = createScenes(world.scene)
  const nav = createNav(SOLIDS)
  const nobody = { position: new THREE.Vector3(999, 0, 999) }

  // الطالب في صفحة البداية، نراه من الخلف
  const student: any = (createPerson as any)({ gender: 'm', color: MAN_COLORS[0].hex })
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.52, 0.2), new THREE.MeshStandardMaterial({ color: '#1b1c20', roughness: 0.8 }))
  bag.position.set(0, 1.05, -0.2); bag.castShadow = true
  student.userData.body.add(bag)
  student.userData.body.rotation.y = Math.PI
  student.position.set(6.5, 0, 10)
  world.scene.add(student)

  const lights = world.scene.children.filter((o: any) => o.isLight) as any[]
  const lamps = new THREE.Group()
  for (let x = -48; x <= 48; x += 12) for (const z of [3.4, 8.6]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd58a', toneMapped: false }))
    bulb.position.set(x, 3.4, z); lamps.add(bulb)
  }
  world.scene.add(lamps)
  const sky = (night: boolean) => {
    const color = night ? '#141a30' : '#e9bf98'
    world.scene.background = new THREE.Color(color)
    world.scene.fog.color.set(color)
    for (const l of lights) {
      if (l.isDirectionalLight) { l.color.set(night ? '#8fa6e6' : '#ffbf7a'); l.intensity = night ? 0.7 : 2.8 }
      else l.intensity = night ? 0.28 : 0.85
    }
    lamps.visible = night
    world.scene.environmentIntensity = night ? 0.1 : 0.35
  }
  sky(false)

  let current: any = null, room: any = null
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), lookNow = new THREE.Vector3()
  const pointer = { x: 0, y: 0 }
  addEventListener('pointermove', (e) => { pointer.x = e.clientX / innerWidth - 0.5; pointer.y = e.clientY / innerHeight - 0.5 })

  function select(id: string | null) {
    const next = SCENES.find((s) => s.id === id) ?? null
    if (next === current) return
    current = next
    if (next?.room) room = scenes.show(next.room[0], { gender: 'm', color: MAN_COLORS[2].hex, pattern: 'plain' }, next.room[1])
    else { scenes.hide(); room = null }
    student.visible = !next
    sky(!!next?.night)
    jump = true
  }

  let jump = true, prev = performance.now(), alive = true
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || localStorage.getItem('gn-motion') === 'off'
  function frame(now: number) {
    if (!alive) return
    const dt = Math.min(0.05, (now - prev) / 1000), t = now / 1000
    prev = now
    world.update(dt, t, nobody, nav)
    scenes.update(t)
    const sway = still() ? 0 : 1
    const narrow = innerWidth < innerHeight
    if (room) { pos.copy(room.pos); look.copy(room.look); world.camera.fov = narrow ? 58 : 44 }
    else if (current) { pos.set(...(current.view[0] as [number, number, number])); look.set(...(current.view[1] as [number, number, number])); world.camera.fov = narrow ? 55 : 40 }
    else {
      pos.set((narrow ? 7.6 : 7.3) + Math.sin(t * 0.12) * 0.5 * sway, 2.45, 14.6 + Math.cos(t * 0.09) * 0.4 * sway)
      look.set(narrow ? 6.2 : 8, 1.9, -6); world.camera.fov = narrow ? 52 : 40
    }
    pos.x += pointer.x * 0.7 * sway; pos.y -= pointer.y * 0.35 * sway
    const k = jump ? 1 : 1 - Math.exp(-3 * dt)
    jump = false
    world.camera.position.lerp(pos, k); lookNow.lerp(look, k)
    world.camera.lookAt(lookNow)
    world.camera.updateProjectionMatrix()
    world.follow(lookNow)
    world.renderer.render(world.scene, world.camera)
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  return { select, stop: () => (alive = false) }
}
