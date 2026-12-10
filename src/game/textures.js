// خامات مرسومة بالكود: رمل، قماش، تطريز، جدران
import * as THREE from 'three'

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

// عشوائية ثابتة حتى يبدو القماش نفسه عند كل لاعب
const seeded = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647)

function grain(g, w, h, n, alpha, rnd = Math.random) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = rnd() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(60,35,10,${alpha})`
    g.fillRect(rnd() * w, rnd() * h, 1.5, 1.5)
  }
}

export const sand = () => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = '#d8b98c'; g.fillRect(0, 0, w, h)
  const rnd = seeded(7)
  for (let i = 0; i < 90; i++) {
    const x = rnd() * w, y = rnd() * h, r = 20 + rnd() * 70
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, rnd() > 0.5 ? 'rgba(236,212,170,.35)' : 'rgba(176,138,92,.22)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  grain(g, w, h, 9000, 0.14, rnd)
}, [28, 28])

export const asphalt = (rx, ry) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5d5750'; g.fillRect(0, 0, w, h)
  grain(g, w, h, 5000, 0.12)
  const sandEdge = g.createLinearGradient(0, 0, 0, h)
  sandEdge.addColorStop(0, 'rgba(216,185,140,1)'); sandEdge.addColorStop(0.14, 'rgba(216,185,140,0)')
  sandEdge.addColorStop(0.86, 'rgba(216,185,140,0)'); sandEdge.addColorStop(1, 'rgba(216,185,140,1)')
  g.fillStyle = sandEdge; g.fillRect(0, 0, w, h)
}, [rx, ry])

export const plaster = (color) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h)
  grain(g, w, h, 2500, 0.07)
  const dust = g.createLinearGradient(0, h * 0.65, 0, h)
  dust.addColorStop(0, 'rgba(170,125,75,0)'); dust.addColorStop(1, 'rgba(170,125,75,.4)')
  g.fillStyle = dust; g.fillRect(0, 0, w, h)
})

// أقمشة الملحفة: صباغة موريتانية يدوية (المفتاح يطابق قاعدة البيانات)
export const MELHFA_STYLES = { plain: 'سادة', dots: 'خنط دوائر', stripes: 'خنط أمواج' }

export function melhfaCanvas(color, pattern, size = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d'), rnd = seeded(31), k = size / 512
  g.fillStyle = color; g.fillRect(0, 0, size, size)
  if (pattern === 'plain') return c // بلا أي رسم
  // الرسم بدرجة أغمق من لون القماش حتى يظهر على الألوان الفاتحة
  const ink = new THREE.Color(color).multiplyScalar(0.35).getStyle()
  // تفاوت الصبغة
  for (let i = 0; i < 70; i++) {
    const x = rnd() * size, y = rnd() * size, r = (30 + rnd() * 110) * k
    const grd = g.createRadialGradient(x, y, 0, x, y, r)
    grd.addColorStop(0, rnd() > 0.35 ? 'rgba(255,255,255,.35)' : 'rgba(60,30,80,.1)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd; g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  if (pattern === 'dots') for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
    const cx = (x + (y % 2) * 0.5) * 90 * k + rnd() * 18 * k, cy = y * 90 * k + rnd() * 18 * k
    for (const [r, a] of [[30, 0.55], [19, 0.3], [8, 0.8]]) {
      g.strokeStyle = ink; g.globalAlpha = a; g.lineWidth = 5 * k
      g.beginPath(); g.ellipse(cx, cy, r * k, r * (0.75 + rnd() * 0.3) * k, rnd() * 3, 0, 7); g.stroke()
    }
  }
  g.globalAlpha = 1
  if (pattern === 'stripes') for (let y = -40; y < 560; y += 52) {
    g.strokeStyle = y % 104 ? 'rgba(255,255,255,.75)' : ink; g.globalAlpha = 0.6
    g.lineWidth = (10 + rnd() * 16) * k
    g.beginPath()
    for (let x = 0; x <= 512; x += 16) g.lineTo(x * k, (y + Math.sin(x / 40 + y) * 20 + x * 0.25 - 60) * k)
    g.stroke()
  }
  g.globalAlpha = 1
  grain(g, size, size, 2500 * k, 0.06, rnd)
  return c
}

export const melhfa = (color, pattern) => {
  const t = new THREE.CanvasTexture(melhfaCanvas(color, pattern))
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(2, 1)
  return t
}

// قماش الدراعة (بازان لامع) مع تطريز الصدر على شكل V ونجوم
// مقدمة الثوب عند طرفي الصورة (u=0 و u=1) لذلك نرسم التطريز مرتين
export const daraaCloth = (color, top, bottom) => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = color; g.fillRect(0, 0, w, h)
  for (let x = 0; x < w; x += 26) { g.fillStyle = 'rgba(255,255,255,.09)'; g.fillRect(x, 0, 11, h) }
  grain(g, w, h, 6000, 0.05)
  const dark = color === '#3d66b8'
  const thread = dark ? '#dfe7fb' : '#b07d24'
  const y = (m) => ((top - m) / (top - bottom)) * h // الارتفاع بالمتر
  const star = (cx, cy, r) => {
    g.beginPath()
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, k = i % 2 ? r * 0.45 : r; g.lineTo(cx + Math.cos(a) * k * 0.62, cy + Math.sin(a) * k) }
    g.closePath(); g.fill()
  }
  const poly = (...pts) => { g.beginPath(); pts.forEach(([px, py]) => g.lineTo(px, py)); g.closePath() }
  for (const cx of [0, w]) {
    g.save(); g.translate(cx, 0)
    // لوحة التطريز: إطار عريض يميل نحو الجيب
    g.strokeStyle = thread; g.fillStyle = thread; g.lineJoin = 'miter'
    g.lineWidth = 15
    poly([-50, 0], [58, 0], [50, y(0.98)], [4, y(0.86)], [-34, y(0.98)]); g.stroke()
    g.lineWidth = 7
    g.beginPath(); g.moveTo(-34, y(1.08)); g.lineTo(50, y(1.12)); g.stroke()
    star(30, y(1.3), 36); star(26, y(1.01), 30); star(-20, y(1.06), 20)
    // فتحة العنق V يظهر منها القميص
    g.fillStyle = '#dbe3f3'
    poly([-30, 0], [30, 0], [0, y(1.17)]); g.fill()
    g.lineWidth = 13; g.beginPath(); g.moveTo(-33, 0); g.lineTo(0, y(1.15)); g.lineTo(33, 0); g.stroke()
    g.strokeStyle = 'rgba(60,70,110,.35)'; g.lineWidth = 2
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y(1.2)); g.stroke()
    g.restore()
  }
})

export const carpet = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#8c2f27'; g.fillRect(0, 0, 256, 256)
  for (const [m, c] of [[10, '#e3c27a'], [24, '#2d3a55'], [40, '#a8433a']]) { g.strokeStyle = c; g.lineWidth = 8; g.strokeRect(m, m, 256 - m * 2, 256 - m * 2) }
  g.fillStyle = '#e3c27a'
  for (let y = 70; y < 200; y += 38) for (let x = 70; x < 200; x += 38) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-8, -8, 16, 16); g.restore() }
  grain(g, 256, 256, 2000, 0.12)
})

export function sign(title, subtitle, { bg = '#ffffff', fg = '#1d1d1f', accent = '#0a7d4b' } = {}) {
  return canvasTex(512, 160, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, 512, 160)
    g.fillStyle = accent; g.fillRect(0, 148, 512, 12)
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl'
    g.fillStyle = fg; g.font = '700 62px "IBM Plex Sans Arabic", system-ui, sans-serif'
    g.fillText(title, 256, subtitle ? 58 : 76, 490)
    if (subtitle) { g.fillStyle = accent; g.font = '600 32px "IBM Plex Sans Arabic", system-ui, sans-serif'; g.fillText(subtitle, 256, 118, 490) }
  })
}

// لافتات بألوان أصحابها، مرسومة من جديد حسب صور المحلات في نواكشوط
export function brand(kind) {
  const wide = kind === 'etak' || kind === 'big' || kind === 'hotel'
  const W = wide ? 1024 : 512, H = wide ? 256 : 192
  return canvasTex(W, H, (g) => {
    const text = (s, x, y, size, color, font = 'IBM Plex Sans Arabic', max = W - 20) => {
      g.fillStyle = color; g.font = `700 ${size}px "${font}", system-ui, sans-serif`
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y, max)
    }
    g.fillStyle = kind === 'big' ? '#232d55' : '#ffffff'; g.fillRect(0, 0, W, H)
    if (kind === 'bankily') {
      g.strokeStyle = '#f5b014'; g.lineWidth = 9; g.strokeRect(34, 30, 70, 124)
      text('BPM', 69, 92, 28, '#1c6f7e', 'Inter')
      text('Bankily', 312, 50, 66, '#10798c', 'Inter')
      text('بنكيلي', 312, 117, 70, '#f5b014')
      text('PAR BPM', 380, 172, 20, '#6b6b6b', 'Inter')
    } else if (kind === 'sedad') {
      g.strokeStyle = '#12803f'; g.lineWidth = 20; g.beginPath()
      for (let i = 0; i <= 6; i++) { const a = (i * Math.PI) / 3 - Math.PI / 2, x = 82 + 62 * Math.cos(a), y = 96 + 62 * Math.sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y) }
      g.stroke(); text('BMI', 82, 98, 30, '#12803f', 'Inter')
      text('بنك السداد', 326, 62, 62, '#12803f', undefined, 320)
      text('SEDAD BANK', 326, 126, 40, '#1d1d1f', 'Inter', 320)
      text('By BMI', 420, 168, 24, '#555555', 'Inter')
    } else if (kind === 'masrvi') {
      g.fillStyle = '#15cf9e'; g.beginPath(); g.arc(96, 96, 78, 0, Math.PI * 2); g.fill()
      g.strokeStyle = '#13235a'; g.lineWidth = 15; g.lineCap = g.lineJoin = 'round'; g.beginPath()
      g.moveTo(140, 78); g.lineTo(120, 52); g.quadraticCurveTo(76, 72, 105, 100); g.quadraticCurveTo(140, 130, 58, 134); g.stroke()
      g.fillStyle = '#13235a'; for (const y of [76, 102]) { g.beginPath(); g.arc(66, y, 8, 0, Math.PI * 2); g.fill() }
      text('Masrvi', 342, 68, 74, '#13235a', 'Inter', 310)
      text('مصرفي', 342, 138, 62, '#0f9c78')
    } else if (kind === 'etak') {
      text('ETAK', 230, 92, 150, '#d2232a', 'Inter', 420)
      text('أتاك الخير', 730, 66, 82, '#1f7a43')
      text('EL KHEIR', 730, 138, 64, '#1f7a43', 'Inter')
      g.fillStyle = '#1f7a43'; g.fillRect(40, 196, 220, 14); g.fillRect(764, 196, 220, 14)
      text('SuperMarché', 512, 204, 64, '#24562f', 'Inter', 480)
    } else if (kind === 'big') {
      text('BIGMARKET', 262, 128, 90, '#ffffff', 'Inter', 480)
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(556, 128, 62, 48, 0, 0, Math.PI * 2); g.fill()
      text('TTM', 556, 130, 34, '#232d55', 'Inter')
      text('بيگ ماركت', 825, 126, 96, '#ffffff', undefined, 350)
    } else {
      text('HOTEL', 270, 100, 120, '#1f2f5a', 'Inter')
      text('★★★★', 270, 200, 56, '#1f2f5a', 'Inter')
      text('فـنـدق', 760, 128, 130, '#b98a22')
    }
  })
}
