// كل ما يخص Supabase هنا
import { createClient } from '@supabase/supabase-js'
import { pickRoom } from './logic.js'

const url = (import.meta.env.VITE_SUPABASE_URL || 'https://fweuefpjwlmazdfbgzpa.supabase.co')
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_eHjWMQkXBf3jRI7e-qlbqg_ipslrgaN') /* مفتاح عام، والحماية من RLS */
const db = url && key ? createClient(url, key, { realtime: { params: { eventsPerSecond: 8 } } }) : null

export async function saveRun(run) {
  if (!db) return { error: 'no-config' }
  const { error } = await db.from('runs').insert({
    name: run.name, avatar: run.gender, color: run.color, score: run.money,
    duration_sec: Math.min(3600, Math.max(20, Math.round(run.duration))),
  })
  return { error }
}

export async function topRuns() {
  if (!db) return { data: [], error: 'no-config' }
  const { data, error } = await db.from('runs').select('name,avatar,color,score,duration_sec')
    .order('score', { ascending: false }).order('duration_sec').limit(10)
  return { data: (data ?? []).map((r) => ({ ...r, money: r.score })), error }
}

export function watchRuns(onChange) {
  return db?.channel('runs-feed')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'runs' }, onChange)
    .subscribe()
}

// ردهة صغيرة نعرف منها كم لاعباً في كل حي
async function chooseRoom() {
  const lobby = db.channel('lobby', { config: { presence: { key: crypto.randomUUID() } } })
  const room = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(1), 4000)
    lobby.on('presence', { event: 'sync' }, () => {
      const counts = {}
      for (const [p] of Object.values(lobby.presenceState())) if (p?.room) counts[p.room] = (counts[p.room] ?? 0) + 1
      clearTimeout(timer)
      resolve(pickRoom(counts))
    }).subscribe()
  })
  lobby.track({ room })
  return room
}

// حركة اللاعبين: Presence لمعرفة من حضر، و Broadcast للمواقع
export async function joinCity(me, { onMove, onLeave, onCount }) {
  if (!db) return null
  const room = await chooseRoom()
  const id = crypto.randomUUID()
  const ch = db.channel(`hay-${room}`, { config: { presence: { key: id } } })
  let last = null, ready = false
  const send = () => ready && last && ch.send({ type: 'broadcast', event: 'move', payload: { id, ...me, ...last } })

  ch.on('broadcast', { event: 'move' }, ({ payload }) => onMove(payload))
    .on('presence', { event: 'sync' }, () => onCount(Object.keys(ch.presenceState()).length, room))
    .on('presence', { event: 'join' }, ({ key }) => key !== id && setTimeout(send, 300))
    .on('presence', { event: 'leave' }, ({ key }) => onLeave(key))
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') { ready = true; ch.track({ id }); send() }
    })

  return { move(pos) { last = pos; send() } }
}
