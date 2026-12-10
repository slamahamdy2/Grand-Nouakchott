// يتأكد أن الربط يعمل دون أن يكتب أي صف
const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
if (!url || !key) { console.log('املأ الرابط والمفتاح في .env.local أولاً'); process.exit(1) }
if (key.startsWith('sb_secret_')) { console.log('هذا مفتاح سري! استعمل المفتاح العام sb_publishable_'); process.exit(1) }
const api = `${url}/rest/v1/runs`, headers = { apikey: key, 'content-type': 'application/json' }

const read = await fetch(`${api}?select=id&limit=1`, { headers })
if (!read.ok) { console.log(`القراءة فشلت (${read.status}). هل شغّلت schema.sql؟`); process.exit(1) }
console.log('القراءة تعمل')

// صف مخالف عمداً: يجب أن ترفضه القيود
const bad = { name: '', avatar: 'm', color: '#ffffff', score: 1, duration_sec: 60 }
const write = await fetch(api, { method: 'POST', headers, body: JSON.stringify(bad) })
const body = await write.json().catch(() => ({}))
console.log(body.code === '23514' ? 'الإضافة محمية وتعمل. كل شيء جاهز' : `نتيجة غير متوقعة: ${write.status} ${body.message ?? ''}`)
