import './style.css'
import { tr, lang, languageButtons } from '../i18n.js'
import * as THREE from 'three'
import * as L from './logic.js'
import { PLACES, BUS_LANE, SOLIDS, DOORS, createWorld, createBus } from './world.js'
import { createNav } from './nav.js'
import { createPerson, createChild, stepTowards, MAN_COLORS, WOMAN_COLORS } from './people.js'
import { MELHFA_STYLES, melhfaCanvas } from './textures.js'
import { createScenes } from './scenes.js'
import { saveRun, topRuns, watchRuns, joinCity } from './net.js'

const $ = (s) => document.querySelector(s)
const WALK = 6.5
// الرجوع إلى الصفحة الرئيسية متاح دائماً، مع تأكيد إن كان اليوم قد بدأ
const home = document.createElement('a')
home.href = '/'
home.className = 'home'
home.textContent = 'الرئيسية'
home.onclick = (e) => { if (run && state !== 'end' && !confirm(tr('تخرج الآن ويضيع يومك. متأكد؟'))) e.preventDefault() }
languageButtons(document.body).prepend(home)

// ننتظر الخط حتى تُرسم اللافتات به
await Promise.race([document.fonts.load('700 40px "IBM Plex Sans Arabic"', 'نواكشوط'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {})

const world = createWorld($('#c'))
const look = { gender: 'f', color: WOMAN_COLORS[0].hex, pattern: 'dots', name: '' }
let me, target = null, state = 'menu', startedAt = 0, wallet = L.WALLET, arrived = 0, gotSeat = false, teaPoints = 0
let city = null, bus = null, step = 0, lastSent = 0, spin = 0, run = 0
const others = new Map()
const nav = createNav(SOLIDS)
const scenes = createScenes(world.scene)
let cine = null, focus = 0, revision = 0, homeArmed = false
const sister = createChild()
sister.visible = false
world.scene.add(sister)
let path = [], following = false, trail = [], scripts = []

function walkTo(point) { path = nav.findPath(me.position, point); target = path.shift() ?? null }
// مشهد قصير: الدخول من الباب أو الخروج منه
const script = (person, x, z, speed = 3) => new Promise((done) => scripts.push({ person, target: { x, z }, speed, done }))

function dress() {
  const pos = me?.position.clone() ?? new THREE.Vector3(PLACES.home.x, 0, PLACES.home.z)
  if (me) world.scene.remove(me)
  me = createPerson({ ...look, name: state === 'menu' ? '' : look.name })
  me.position.copy(pos)
  world.scene.add(me)
}

let audio
function beep(freq = 660, ms = 90) {
  try {
    audio ??= new AudioContext()
    const o = audio.createOscillator(), g = audio.createGain(), end = audio.currentTime + ms / 1000
    o.frequency.value = freq
    g.gain.setValueAtTime(0.07, audio.currentTime); g.gain.exponentialRampToValueAtTime(0.001, end)
    o.connect(g).connect(audio.destination); o.start(); o.stop(end)
  } catch {}
}

/* ---------- الواجهة ---------- */
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const sheet = (html, kind = '') => { const p = $('#sheet'); p.className = kind; p.innerHTML = `<div class="grabber"></div>${html}`; p.hidden = false; return p }
const closeSheet = () => { $('#sheet').hidden = true }
const toast = (title, text = '') => {
  const t = $('#toast')
  t.innerHTML = `<b>${esc(title)}</b>${text ? `<span>${esc(text)}</span>` : ''}`
  t.hidden = false
  clearTimeout(t.timer); t.timer = setTimeout(() => (t.hidden = true), 2800)
}
const pay = (n) => { wallet -= n; $('#money').textContent = wallet }

function startMenu() {
  state = 'menu'; $('#hud').hidden = true; world.marker.visible = false
  scripts = []; following = false; sister.visible = false
  setOverview(false)
  leave()
  me.visible = true
  me.position.set(PLACES.home.x, 0, PLACES.home.z); dress()
  renderMenu()
}

function renderMenu() {
  const colors = look.gender === 'm' ? MAN_COLORS : WOMAN_COLORS
  const p = sheet(`
    <header><h1>گراند نواكشوط</h1><p>يوم طالب في العاصمة. المحاضرة تبدأ <bdi>08:15</bdi>.</p></header>
    <div class="segmented">
      <button data-g="f" aria-pressed="${look.gender === 'f'}">امرأة</button>
      <button data-g="m" aria-pressed="${look.gender === 'm'}">رجل</button>
    </div>
    <h2>${look.gender === 'm' ? 'لون الدراعة' : 'لون الملحفة'}<em>${colors.find((c) => c.hex === look.color).name}</em></h2>
    <div class="swatches">${colors.map((c) => `<button class="swatch" data-c="${c.hex}" style="--c:${c.hex}" aria-label="${c.name}" aria-pressed="${c.hex === look.color}"></button>`).join('')}</div>
    ${look.gender === 'f' ? `<h2>الصبغة<em>${MELHFA_STYLES[look.pattern]}</em></h2>
    <div class="fabrics">${Object.entries(MELHFA_STYLES).map(([k, v]) => `<button data-p="${k}" aria-label="${v}" aria-pressed="${k === look.pattern}" style="background-image:url(${melhfaCanvas(look.color, k, 128).toDataURL()})"></button>`).join('')}</div>` : ''}
    <input id="name" maxlength="20" placeholder="اسمك" autocomplete="nickname" value="${esc(look.name)}">
    <button id="go" class="primary">ابدأ اليوم</button>
    <button id="board" class="plain">ترتيب اللاعبين</button>`, 'menu')
  const choose = (change) => { Object.assign(look, change); dress(); const y = p.scrollTop; renderMenu(); p.scrollTop = y }
  p.querySelector('#name').oninput = (e) => (look.name = e.target.value)
  p.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => b.dataset.g !== look.gender && choose({ gender: b.dataset.g, color: b.dataset.g === 'm' ? MAN_COLORS[2].hex : WOMAN_COLORS[0].hex })))
  p.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => choose({ color: b.dataset.c })))
  p.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => choose({ pattern: b.dataset.p })))
  p.querySelector('#go').onclick = () => {
    look.name = look.name.trim().slice(0, 20)
    if (!look.name) return p.querySelector('#name').focus()
    begin()
  }
  p.querySelector('#board').onclick = () => showBoard(startMenu)
}

/* ---------- المشاهد ---------- */
// دخول المنزل في أي وقت، والمهمة تنتظرك في الخارج
function visitHome() {
  state = 'cine'; target = null; path = []; homeArmed = false
  stepTowards(me, me.position, 0, 0, 0)
  enter('bedroom', 'stand', following)
  const p = sheet('<button id="out-home" class="primary">اخرج من المنزل</button>', 'bare')
  p.querySelector('#out-home').onclick = () => { closeSheet(); leave(); state = 'play' }
}
function enter(name, pose, withSister) {
  document.body.classList.remove('cine')
  cine = scenes.show(name, look, pose, withSister)
  world.camera.fov = innerWidth < innerHeight ? 58 : 42
  // نرفع المشهد حتى لا تغطيه اللوحة السفلية
  if (name === 'alarms') world.camera.clearViewOffset()
  else world.camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.17, innerWidth, innerHeight)
  document.body.classList.add('cine')
  $('#toast').hidden = true
  first = true
}
function leave() {
  if (!cine) return
  cine = null; scenes.hide()
  world.camera.fov = 38
  world.camera.clearViewOffset()
  world.camera.updateProjectionMatrix()
  document.body.classList.remove('cine')
  first = true
}
const pause = (ms) => new Promise((r) => setTimeout(r, ms))
function mission(title, text, done) {
  const el = $('#mission')
  el.innerHTML = `<small>${done ? 'تمت المهمة' : 'مهمة جديدة'}</small><b>${esc(title)}</b>${text ? `<span>${esc(text)}</span>` : ''}`
  el.className = done ? 'done' : ''
  el.hidden = false
  clearTimeout(el.timer); el.timer = setTimeout(() => (el.hidden = true), 2600)
  beep(done ? 880 : 520, 160)
}

function begin() {
  run++
  wallet = L.WALLET; arrived = 0; gotSeat = false; teaPoints = 0; focus = 0; revision = 0; target = null; spin = 0
  $('#money').textContent = wallet
  path = []; trail = []; scripts = []; following = false
  state = 'cine'; $('#hud').hidden = true; me.visible = false; sister.visible = false
  enter('bed', 'asleep')
  mission('استيقظ', 'شيء ما ليس على ما يرام...')
  const id = run
  closeSheet()
  setTimeout(() => {
    if (id !== run) return
    beep(990, 400)
    enter('alarms')
    $('#mission').hidden = true
    const p = sheet('<button id="up" class="primary">يا ويلي! فاتتني كل المنبهات</button>', 'bare')
    p.querySelector('#up').onclick = wake
  }, 2400)
}

async function wake() {
  closeSheet(); leave()
  const id = run, home = PLACES.home
  homeArmed = false
  state = 'scene'; startedAt = performance.now(); $('#hud').hidden = false
  // تخرجان من باب المنزل معاً
  me.visible = true; me.position.set(home.x, 0, home.z - 1.9); dress()
  sister.position.set(home.x + 0.2, 0, home.z - 2.2); sister.visible = true
  $('#goal').textContent = STEPS[0].goal
  script(sister, home.x - 0.9, home.z - 0.1, 2.2)
  script(me, home.x, home.z, 2.6).then(() => { if (id !== run) return; following = true; goStep(0); mission('المحاضرة 08:15', 'أوصل أختك ثم الحق بالبيس') })
  city ??= await joinCity({ name: look.name, gender: look.gender, color: look.color, pattern: look.pattern }, { onMove, onLeave, onCount })
  city?.move(here())
}

// داخل البيس المزدحم
async function ride() {
  const id = run
  if (bus) { world.scene.remove(bus); bus = null }
  state = 'cine'; closeSheet()
  enter('bus', gotSeat ? 'sit' : 'stand')
  mission(gotSeat ? 'مقعد في البيس' : 'واقف في الزحام', gotSeat ? 'استرح قليلاً' : 'تمسّك جيداً')
  await pause(4200)
  if (id !== run) return
  leave()
  me.visible = true; me.position.set(PLACES.uni.x, 0, PLACES.uni.z + 8)
  goStep(2); city?.move(here())
}

// المحاضرة: قاوم النعاس
async function lecture() {
  const id = run
  state = 'cine'; $('#goal').textContent = 'قاوم النعاس'
  enter('classroom', 'sit')
  mission('المحاضرة', 'لا تنم أمام الأستاذ')
  const p = sheet(`<h3>النعاس يغلبك...</h3><p>اضغط لتبقى مستيقظاً حتى تنتهي المحاضرة.</p>
    <div class="meter"><i></i></div><button id="awake" class="primary">استيقظ!</button>`)
  let energy = 70, total = 0, ticks = 0
  p.querySelector('#awake').onclick = () => { energy = Math.min(100, energy + 12); beep(600, 40) }
  while (ticks < 80) {
    await pause(100)
    if (id !== run || !cine) return
    energy = Math.max(0, energy - 2.4)
    total += energy; ticks++
    p.querySelector('.meter i').style.width = `${energy}%`
    p.querySelector('.meter i').style.background = energy > 35 ? 'var(--green)' : 'var(--red)'
    cine.actor.userData.drowsy((100 - energy) / 100)
  }
  focus = Math.round(Math.min(100, total / ticks * 1.4))
  closeSheet(); leave()
  const door = PLACES.uni
  state = 'scene'; me.visible = true; me.position.set(door.x, 0, door.z - 1.9)
  mission('المحاضرة', `تركيزك ${focus} من 100`, true)
  await script(me, door.x, door.z, 2.4)
  if (id === run) goStep(3)
}

// العودة: مراجعة ثم نوم
const QUESTIONS = [
  ['ما قاعدة البيانات داخل Supabase؟', ['PostgreSQL', 'Excel', 'MongoDB']],
  ['ماذا يحمي صفوف الجدول من العبث؟', ['RLS', 'CSS', 'Wi-Fi']],
  ['كيف يرى اللاعبون بعضهم مباشرة؟', ['Realtime', 'الطابعة', 'البريد']],
]
async function homework() {
  const id = run
  state = 'cine'; $('#goal').textContent = 'راجع قبل النوم'
  world.marker.visible = false; following = false
  enter('bedroom', 'stand')
  mission('وصلت إلى المنزل', 'راجع دروسك قبل النوم', true)
  await pause(2400)
  if (id !== run) return
  enter('study')
  mission('المراجعة', 'ثلاثة أسئلة ثم النوم')
  for (const [question, answers] of QUESTIONS) {
    const options = answers.map((a, i) => ({ a, i })).sort(() => Math.random() - 0.5)
    const p = sheet(`<h3>${question}</h3>${options.map((o) => `<button class="choice" data-i="${o.i}"><b><bdi>${o.a}</bdi></b></button>`).join('')}`)
    const ok = await new Promise((done) => p.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => done(b.dataset.i === '0'))))
    if (id !== run) return
    if (ok) revision += 50
    toast(ok ? 'إجابة صحيحة' : `الصحيح: ${answers[0]}`); beep(ok ? 880 : 220, 140)
  }
  closeSheet()
  enter('bed', 'phone')
  mission('ليلة سعيدة', 'لا تنس المنبه هذه المرة', true)
  await pause(2600)
  if (id === run) finishDay()
}

/* ---------- يوم واحد متصل ---------- */
const STEPS = [
  { place: 'school', goal: 'أوصل أختك الصغيرة إلى المدرسة', run: dropSister },
  { place: 'bus',    goal: 'توجّه إلى موقف البيس',          run: transport },
  { place: 'uni',    goal: 'ادخل المعهد قبل 08:15',         run: reachUni },
  { place: 'market', goal: 'اشترِ لوازم الأتاي من السوق',    run: marketGame },
  { place: 'tent',   goal: 'أعدّ الأتاي لضيوف العائلة',      run: teaGame },
  { place: 'home',   goal: 'عُد إلى المنزل للمراجعة',        run: homework },
]

function goStep(i) {
  step = i; state = 'play'; target = null
  const p = PLACES[STEPS[i].place]
  world.marker.position.set(p.x, 0, p.z)
  world.marker.visible = true
  $('#goal').textContent = STEPS[i].goal
}

// الأخت تدخل المدرسة من الباب
function dropSister() {
  state = 'scene'; following = false; world.marker.visible = false
  const id = run, door = PLACES.school
  script(sister, door.x, door.z - 0.6, 2).then(() => script(sister, door.x, door.z - 1.9, 1.6)).then(() => {
    if (id !== run) return
    sister.visible = false
    toast('دخلت أختك المدرسة', 'الآن إلى موقف البيس'); beep(); goStep(1)
  })
}

function transport() {
  state = 'busy'; world.marker.visible = false
  const p = sheet(`<h3>كيف تذهب إلى المعهد؟</h3>
    <button class="choice" id="bybus"><b>البيس</b><span>رخيص، لكن المقاعد قليلة</span><em>${L.BUS_FARE} أوقية</em></button>
    <button class="choice" id="bytaxi"><b>تاكسي</b><span>مقعد مضمون وبلا انتظار</span><em>${L.TAXI_FARE} أوقية</em></button>`)
  p.querySelector('#bytaxi').onclick = () => {
    pay(L.TAXI_FARE); gotSeat = true; closeSheet()
    me.position.set(PLACES.uni.x, 0, PLACES.uni.z + 8)
    goStep(2); city?.move(here())
  }
  p.querySelector('#bybus').onclick = () => { pay(L.BUS_FARE); waitForBus() }
}

function waitForBus() {
  const id = run
  bus = createBus(); bus.position.set(-40, 0, BUS_LANE - 0.8); world.scene.add(bus)
  const p = sheet(`<h3>البيس يقترب</h3><p>اضغط حالما يظهر الزر الأخضر لتسبق إلى المقعد.</p><button id="seat" class="primary" disabled>انتظر</button>`)
  const b = p.querySelector('#seat')
  let late
  const end = (ok) => {
    clearTimeout(late); b.onclick = null; b.disabled = true
    gotSeat = ok
    toast(ok ? 'جلست' : 'بقيت واقفاً', ok ? 'مقعد قرب النافذة' : `الزحام أخّرك ${L.STANDING_DELAY} دقائق`)
    beep(ok ? 880 : 220, ok ? 120 : 300)
    if (!ok) startedAt -= L.STANDING_DELAY * L.MS_PER_MINUTE
    setTimeout(() => { if (id !== run) return; ride() }, 900)
  }
  setTimeout(() => {
    b.disabled = false; b.textContent = 'اقفز إلى المقعد'; b.classList.add('go'); beep(990, 70)
    b.onclick = () => end(true)
    late = setTimeout(() => end(false), 800)
  }, 1800 + Math.random() * 2200)
}

async function reachUni() {
  const id = run, door = PLACES.uni
  state = 'scene'; world.marker.visible = false
  arrived = L.gameMinutes(performance.now() - startedAt)
  const onTime = arrived <= L.CLASS_TIME
  toast(onTime ? 'وصلت في الوقت' : 'وصلت متأخراً', `الساعة ${L.formatClock(arrived)}. بعد المحاضرة: إلى السوق`)
  beep(onTime ? 880 : 240, 200)
  // تدخل من الباب
  await script(me, door.x, door.z - 1.9, 2.4)
  if (id !== run) return
  me.visible = false
  lecture()
}

function marketGame() {
  state = 'busy'
  let s = { ask: Math.min(400, wallet), floor: 200 + Math.floor(Math.random() * 8) * 10, patience: 4 }
  s.floor = Math.min(s.floor, s.ask - 40)
  const buy = (price, angry) => {
    closeSheet(); pay(price)
    toast(angry ? 'غضب البائع' : 'تم الشراء', `سكر وأتاي ونعناع بـ ${price} أوقية`)
    beep(angry ? 240 : 880)
    goStep(4)
  }
  const render = (quote) => {
    const offers = [0.5, 0.7, 0.85].map((r) => Math.round((s.ask * r) / 10) * 10)
    const p = sheet(`<h3>سكر وأتاي ونعناع</h3><p class="quote">${quote}</p>
      <p class="figure">${s.ask}<small>أوقية</small></p>
      <div class="offers">${offers.map((o) => `<button class="tinted" data-o="${o}">${o}</button>`).join('')}</div>
      <button id="buy" class="plain">أشتري بسعره</button>`)
    p.querySelector('#buy').onclick = () => buy(s.ask)
    p.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => {
      const r = L.haggle(s, Number(b.dataset.o))
      beep(520, 50)
      if (r.done) return buy(r.price, r.angry)
      s = r
      render(r.tooLow ? '«لا والله، هذا لا يأتي برأس المال.»' : '«خلاص، نقصت لك شيئاً.»')
    }))
  }
  render('«هذا أحسن أتاي في السوق.»')
}

function teaGame() {
  state = 'busy'; world.marker.visible = false
  let round = 0, raf = 0
  const id = run, names = ['الأول', 'الثاني', 'الثالث']
  const next = () => {
    if (id !== run) return
    const p = sheet(`<h3>الكأس ${names[round]}</h3><p>صبّ حين يمر المؤشر في الوسط لتصنع رغوة جيدة.</p>
      <div class="gauge"><i></i><b></b></div><button id="pour" class="primary">صبّ</button>`)
    const dot = p.querySelector('.gauge b'), t0 = performance.now(), speed = 850 - round * 140
    let pos = 0
    const move = (t) => { pos = 0.5 - Math.cos((Math.max(0, t - t0) / speed) * Math.PI) / 2; dot.style.left = `${pos * 100}%`; raf = requestAnimationFrame(move) }
    raf = requestAnimationFrame(move)
    p.querySelector('#pour').onclick = (e) => {
      e.target.disabled = true
      cancelAnimationFrame(raf)
      const score = L.teaScore(pos)
      teaPoints += score; beep(score ? 700 + score * 2 : 220, 150)
      toast(score === 100 ? 'رغوة ممتازة' : score ? 'مقبول' : 'انسكب الأتاي')
      if (++round < 3) return setTimeout(next, 500)
      setTimeout(() => { if (id !== run) return; closeSheet(); mission('الأتاي', `رصيدك ${teaPoints} من 300`, true); goStep(5) }, 500)
    }
  }
  next()
}

/* ---------- النهاية والترتيب ---------- */
async function finishDay() {
  leave(); state = 'end'; $('#hud').hidden = false; me.visible = true; closeSheet(); $('#goal').textContent = 'انتهى يومك'
  const score = L.dayScore({ arrived, gotSeat, wallet, tea: teaPoints, study: focus + revision })
  const { error } = await saveRun({ name: look.name, gender: look.gender, color: look.color, pattern: look.pattern, money: score, arrived: Math.min(arrived, 1440), got_seat: gotSeat, duration: (performance.now() - startedAt) / 1000 })
  const text = ({
    ar: `گراند نواكشوط: وصلت المعهد ${L.formatClock(arrived)} وجمعت ${score} نقطة. هل تتفوق عليّ؟`,
    fr: `Grand Nouakchott : arrivé à ${L.formatClock(arrived)}, ${score} points. Tu fais mieux ?`,
    en: `Grand Nouakchott: I got in at ${L.formatClock(arrived)} with ${score} points. Can you beat me?`,
  })[lang] + `\n${location.origin}`
  const p = sheet(`<h3>يومك يا ${esc(look.name)}</h3>
    <p class="figure">${score}<small>نقطة</small></p>
    <ul class="list">
      <li><span>الوصول إلى المعهد</span><b><bdi>${L.formatClock(arrived)}</bdi></b></li>
      <li><span>المقعد</span><b>${gotSeat ? 'جلست' : 'وقفت'}</b></li>
      <li><span>الباقي في الجيب</span><b>${wallet} أوقية</b></li>
      <li><span>الأتاي</span><b>${teaPoints} من 300</b></li>
      <li><span>الدراسة والمراجعة</span><b>${focus + revision} من 250</b></li>
    </ul>
    ${error ? '<p class="warn">لم تُحفظ النتيجة. تحقق من الاتصال.</p>' : ''}
    <a class="primary" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">تحدَّ أصدقاءك</a>
    <div class="offers"><button class="tinted" id="board">الترتيب</button><button class="tinted" id="again">يوم جديد</button></div>`)
  p.querySelector('#board').onclick = () => showBoard(startMenu)
  p.querySelector('#again').onclick = startMenu
}

let drawBoard = null
async function showBoard(back) {
  drawBoard = async () => {
    const { data, error } = await topRuns()
    if (!drawBoard) return
    const p = sheet(`<h3>أفضل الأيام</h3>
      ${error ? '<p class="warn">الترتيب غير متاح الآن.</p>' : data.length ? '' : '<p>لا توجد نتائج بعد. كن الأول.</p>'}
      <ul class="list">${data.map((r, i) => `<li><i>${i + 1}</i><span>${esc(r.name)}</span><b>${r.money}</b></li>`).join('')}</ul>
      <button id="back" class="primary">رجوع</button>`)
    p.querySelector('#back').onclick = () => { drawBoard = null; back() }
  }
  drawBoard()
}
watchRuns(() => drawBoard?.())

/* ---------- اللاعبون الآخرون ---------- */
function onMove(m) {
  let o = others.get(m.id)
  if (!o) {
    const obj = createPerson({ gender: m.gender, color: m.color, pattern: m.pattern, name: String(m.name).slice(0, 20) })
    obj.position.set(Number(m.x), 0, Number(m.z))
    world.scene.add(obj)
    others.set(m.id, (o = { obj, target: m }))
  }
  o.target = { x: Number(m.tx ?? m.x), z: Number(m.tz ?? m.z) }
}
function onLeave(id) {
  const o = others.get(id)
  if (o) { world.scene.remove(o.obj); others.delete(id) }
}
function onCount(n) { $('#online').textContent = n }
const here = () => ({ x: me.position.x, z: me.position.z, tx: target?.x ?? me.position.x, tz: target?.z ?? me.position.z })

/* ---------- الرادار ---------- */
const radar = $('#radar').getContext('2d')
function drawRadar() {
  const S = 240, k = 4.2
  radar.clearRect(0, 0, S, S)
  radar.save()
  radar.beginPath(); radar.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); radar.clip()
  radar.fillStyle = '#26282c'; radar.fillRect(0, 0, S, S)
  const X = (x) => S / 2 + (x - me.position.x) * k, Z = (z) => S / 2 + (z - me.position.z) * k
  radar.fillStyle = '#55585f'
  for (const [z, w] of [[BUS_LANE, 4.2], [-6, 3.4], [35, 3.8], [51, 4]]) radar.fillRect(X(-75), Z(z - w / 2), 150 * k, w * k)
  for (const x of [12, -17]) radar.fillRect(X(x - 1.7), Z(-20), 3.4 * k, 72 * k)
  radar.fillStyle = '#8b8f97'
  for (const s of SOLIDS) if (s.w > 2.5) radar.fillRect(X(s.x - s.w / 2), Z(s.z - s.d / 2), s.w * k, s.d * k)
  const dot = (x, z, r, color) => { radar.fillStyle = color; radar.beginPath(); radar.arc(x, z, r, 0, Math.PI * 2); radar.fill() }
  for (const o of others.values()) dot(X(o.obj.position.x), Z(o.obj.position.z), 5, '#ffd60a')
  // الوجهة تبقى على حافة الرادار إن كانت بعيدة
  const g = PLACES[STEPS[step].place]
  let dx = X(g.x) - S / 2, dz = Z(g.z) - S / 2
  const f = Math.min(1, (S / 2 - 16) / (Math.hypot(dx, dz) || 1))
  dot(S / 2 + dx * f, S / 2 + dz * f, 11, '#0a84ff')
  radar.translate(S / 2, S / 2); radar.rotate(Math.PI - me.userData.body.rotation.y)
  radar.fillStyle = '#fff'; radar.beginPath(); radar.moveTo(0, -13); radar.lineTo(9, 10); radar.lineTo(0, 5); radar.lineTo(-9, 10); radar.fill()
  radar.restore()
}

/* ---------- التحكم والحلقة ---------- */
// لمسة = مشي، سحب = تحريك النظر، إصبعان أو العجلة = تقريب
const touches = new Map()
let moved = 0
const clampZoom = (z) => Math.max(0.6, Math.min(overview ? 1.6 : 4.5, z))
function setOverview(on) {
  overview = on; zoom = 1; pan.set(0, 0, 0)
  $('#map').textContent = on ? 'رجوع' : 'الخريطة'
}
$('#c').addEventListener('pointerdown', (e) => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touches.size === 1) moved = 0; else moved = 99 })
$('#c').addEventListener('pointermove', (e) => {
  const prevPoint = touches.get(e.pointerId)
  if (!prevPoint) return
  const dx = e.clientX - prevPoint.x, dy = e.clientY - prevPoint.y
  if (state === 'menu') spin += dx * 0.012
  else if (cine) return
  else if (touches.size === 2) {
    const other = [...touches].find(([id]) => id !== e.pointerId)[1]
    const before = Math.hypot(prevPoint.x - other.x, prevPoint.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y)
    if (after > 10) zoom = clampZoom(zoom * (before / after))
  } else {
    moved += Math.abs(dx) + Math.abs(dy)
    if (moved > 8) {
      const scale = ((overview ? 130 : 17) * zoom) / innerHeight
      pan.x = Math.max(-55, Math.min(55, pan.x - dx * scale)); pan.z = Math.max(-45, Math.min(45, pan.z - dy * scale))
    }
  }
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
})
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, (e) => {
  if (!touches.delete(e.pointerId) || type === 'pointercancel' || moved > 8 || state !== 'play') return
  const hit = world.pickGround(e)
  if (!hit) return
  const goal = PLACES[STEPS[step].place]
  // الضغط على المنزل أو قربه يأخذك إلى بابه
  const near = [goal, PLACES.home].find((q) => Math.hypot(q.x - hit.x, q.z - hit.z) < 4)
  walkTo(near ?? hit)
  if (overview) setOverview(false)
  pan.set(0, 0, 0)
})
$('#c').addEventListener('wheel', (e) => { if (state !== 'menu') zoom = clampZoom(zoom * Math.exp(e.deltaY * 0.001)) }, { passive: true })
$('#in').onclick = () => (zoom = clampZoom(zoom / 1.4))
$('#out').onclick = () => (zoom = clampZoom(zoom * 1.4))
$('#map').onclick = () => setOverview(!overview)

let zoom = 1, overview = false
const pan = new THREE.Vector3()
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), lookNow = new THREE.Vector3()
let prev = performance.now(), first = true
// المتصفح يوقف الرسم للصفحات المخفية، فنكمل الحساب بمؤقت
const schedule = () => (document.hidden ? setTimeout(() => frame(performance.now()), 50) : requestAnimationFrame(frame))
function frame(now) {
  const dt = Math.min(0.05, (now - prev) / 1000), t = now / 1000
  prev = now
  if (state === 'play' && target) {
    if (stepTowards(me, target, WALK, dt, t)) target = path.shift() ?? null
    if (!target || now - lastSent > 150) { lastSent = now; city?.move(here()) }
  }
  for (let i = scripts.length - 1; i >= 0; i--) {
    const s = scripts[i]
    if (stepTowards(s.person, s.target, s.speed, dt, t)) { scripts.splice(i, 1); s.done() }
  }
  // الأخت تمشي على خطاك نفسها فلا تخترق شيئاً
  if (following) {
    const last = trail[trail.length - 1]
    if (!last || Math.hypot(me.position.x - last.x, me.position.z - last.z) > 0.25) trail.push({ x: me.position.x, z: me.position.z })
    const gap = Math.hypot(me.position.x - sister.position.x, me.position.z - sister.position.z)
    if (gap > 0.9 && trail.length) { if (stepTowards(sister, trail[0], WALK * 1.05, dt, t)) trail.shift() }
    else stepTowards(sister, sister.position, 0, 0, t)
  }
  for (const d of DOORS) {
    const near = [me, sister].some((p) => p.visible && Math.hypot(p.position.x - d.x, p.position.z - d.z) < 1.8)
    d.hinge.rotation.y += ((near ? -1.7 : 0) - d.hinge.rotation.y) * Math.min(1, dt * 8)
  }
  if (state === 'play') {
    const door = Math.hypot(me.position.x - PLACES.home.x, me.position.z - PLACES.home.z)
    if (door > 3) homeArmed = true
    else if (door < 1.4 && homeArmed && STEPS[step].place !== 'home') visitHome()
  }
  if (state === 'play') {
    const p = PLACES[STEPS[step].place]
    if (Math.hypot(me.position.x - p.x, me.position.z - p.z) < 1.4) { stepTowards(me, me.position, 0, 0, t); target = null; city?.move(here()); STEPS[step].run() }
  }
  if (bus) {
    if (state === 'busy') bus.position.x = Math.min(PLACES.bus.x + 1, bus.position.x + 13 * dt)
    else if (state === 'ride') {
      bus.position.x += 13 * dt
      me.position.set(bus.position.x, 0, BUS_LANE - 0.8)
      if (bus.position.x >= PLACES.uni.x - 2) {
        world.scene.remove(bus); bus = null
        me.visible = true; me.position.set(PLACES.uni.x, 0, PLACES.uni.z + 8)
        goStep(2); city?.move(here())
      }
    } else { world.scene.remove(bus); bus = null }
  }
  for (const o of others.values()) stepTowards(o.obj, o.target, WALK, dt, t)
  world.update(dt, t, me, nav)
  if (state !== 'menu' && state !== 'end') $('#clock').textContent = L.formatClock(L.gameMinutes(now - startedAt))
  world.marker.scale.setScalar((overview ? 5 : 1) * (1 + Math.sin(t * 3) * 0.06))

  // الكاميرا
  const portrait = innerWidth < innerHeight
  scenes.update(t)
  $('#radar').hidden = !!cine || state === 'menu' || state === 'end'
  if (!$('#radar').hidden) drawRadar()
  if (cine) {
    camPos.copy(cine.pos); camLook.copy(cine.look)
    if (!portrait) camPos.lerp(cine.look, 0.06)
    world.camera.updateProjectionMatrix()
  } else if (state === 'menu') {
    me.userData.body.rotation.y = spin
    // الشخصية في النصف العلوي على الهاتف، وبجانب اللوحة على الحاسوب
    camPos.set(me.position.x, portrait ? 1.45 : 1.5, me.position.z + (portrait ? 8.6 : 4.4))
    camLook.set(me.position.x + (portrait ? 0 : 1.1), portrait ? -1.05 : 0.95, me.position.z)
  } else if (overview) {
    const d = (portrait ? 150 : 90) * zoom
    camPos.set(pan.x, d, pan.z + 14 + d * 0.55)
    camLook.set(pan.x, 0, pan.z + 14)
  } else {
    const cx = me.position.x + pan.x, cz = me.position.z + pan.z
    camPos.set(cx, (portrait ? 11 : 8) * zoom, cz + (portrait ? 10 : 8.5) * zoom)
    camLook.set(cx, 0.8, cz - 0.5)
  }
  // الضباب يبتعد مع الكاميرا
  const far = state === 'menu' ? 1 : overview ? 9 : Math.max(1, zoom)
  world.scene.fog.near = 38 * far; world.scene.fog.far = 95 * far
  const k = first ? 1 : 1 - Math.exp(-4.5 * dt)
  first = false
  world.camera.position.lerp(camPos, k)
  lookNow.lerp(camLook, k)
  world.camera.lookAt(lookNow)
  world.follow(cine || overview || pan.lengthSq() > 1 ? lookNow : me.position)
  world.renderer.render(world.scene, world.camera)
  schedule()
}

// للتجربة أثناء التطوير فقط
if (import.meta.env.DEV) window.__scene = (n, p) => { closeSheet(); leave(); state = 'cine'; me.visible = false; sister.visible = false; $('#hud').hidden = true; enter(n, p) }
if (import.meta.env.DEV) window.__go = (i) => goStep(i)
if (import.meta.env.DEV) window.__walk = (k) => { walkTo(PLACES[k]); const end = path.at(-1) ?? target; return !!end && Math.hypot(end.x - PLACES[k].x, end.z - PLACES[k].z) < 0.1 }

dress()
startMenu()
schedule()
