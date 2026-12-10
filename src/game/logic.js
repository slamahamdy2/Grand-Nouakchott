// منطق اللعبة الخالص (بلا شاشة) حتى يمكن اختباره
export const DAY_START = 7 * 60 + 45   // 07:45
export const CLASS_TIME = 8 * 60 + 15  // 08:15
export const MS_PER_MINUTE = 2500      // دقيقة اللعبة = ثانيتان ونصف
export const ROOM_SIZE = 15

export const WALLET = 500              // مصروف اليوم (أوقية)
export const BUS_FARE = 20
export const TAXI_FARE = 150
export const STANDING_DELAY = 6        // دقائق تضيع إن بقيت واقفاً

export const gameMinutes = (elapsedMs) => DAY_START + Math.floor(elapsedMs / MS_PER_MINUTE)

export const formatClock = (m) =>
  `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

// المفاوضة: للبائع سعر أدنى سري "floor"
export function haggle({ ask, floor, patience }, offer) {
  if (offer >= ask || offer >= floor + (ask - floor) * 0.5) return { done: true, price: Math.min(offer, ask) }
  if (offer < floor) {
    const left = patience - 1
    if (left <= 0) return { done: true, price: ask, angry: true }
    return { done: false, ask, floor, patience: left, tooLow: true }
  }
  const nextAsk = Math.round((ask + offer) / 2 / 10) * 10
  if (patience - 1 <= 0) return { done: true, price: nextAsk }
  return { done: false, ask: nextAsk, floor, patience: patience - 1 }
}

// الأتاي: المؤشر والمنطقة الخضراء من 0 إلى 1
export const teaScore = (pos) => {
  const d = Math.abs(pos - 0.5)
  return d <= 0.08 ? 100 : d <= 0.2 ? 50 : 0
}

// نقاط اليوم: الالتزام + المقعد + ما بقي في الجيب + الضيافة
export function dayScore({ arrived, gotSeat, wallet, tea, study = 0 }) {
  const onTime = arrived <= CLASS_TIME
  const punctuality = onTime ? 500 + (CLASS_TIME - arrived) * 15 : Math.max(0, 200 - (arrived - CLASS_TIME) * 20)
  return Math.min(2000, punctuality + (gotSeat ? 150 : 0) + Math.max(0, wallet) + tea + study)
}

export function pickRoom(counts) {
  let i = 1
  while ((counts[i] ?? 0) >= ROOM_SIZE) i++
  return i
}
