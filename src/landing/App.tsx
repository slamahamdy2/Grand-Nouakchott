import { useEffect, useRef, useState } from 'react'
import { Play, Compass, Volume2, VolumeX, Settings, Map, Building2, Users, Target, Flag, Search, Trophy, ChevronDown, Vote, X } from 'lucide-react'
import { createStage, SCENES } from './stage'
import { topRuns, watchRuns } from '../game/net.js'
import { createAmbience } from './sound'
import { lang, setLang, LANGS } from '../i18n.js'

const VOTE_URL = import.meta.env.VITE_VOTE_URL as string
const NAV = [['home', 'الرئيسية'], ['features', 'المميزات'], ['gallery', 'المشاهد'], ['leaderboard', 'الترتيب'], ['vote', 'صوّت لنا']]
const FEATURES = [
  [Map, 'عالم مفتوح', 'تجوّل في نواكشوط من المنزل إلى المعهد.'],
  [Building2, 'أماكن تعرفها', 'SupNum والمدارس والبنوك والمجمعات.'],
  [Users, 'شخصيات حيّة', 'مارة وباعة ولاعبون حقيقيون معك.'],
  [Target, 'مهمات يومية', 'البيس، المحاضرة، السوق، والأتاي.'],
  [Flag, 'هوية موريتانية', 'الدراعة والملحفة والخيمة.'],
  [Search, 'استكشاف', 'خريطة ورادار وزوايا لم ترها.'],
] as const

function Logo() {
  return (
    <svg className="logo" viewBox="0 0 120 44" aria-hidden="true">
      <path d="M2 40h116M10 40V28h9v12M24 40V22q7-9 14 0v18M44 40V8l3-6 3 6v32M56 40V26q12-16 24 0v14M86 40V18h6v22M96 40V30h12v10" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  )
}

function Alarms() {
  const [alarms, setAlarms] = useState(['6:00', '6:02', '6:04', '6:06', '6:08', '6:09'].map((time) => ({ time, on: true })))
  return (
    <ul className="alarms glass">
      {alarms.map((a, i) => (
        <li key={a.time}>
          <b dir="ltr">{a.time} <small>a.m.</small></b>
          <button role="switch" aria-checked={a.on} aria-label={`منبه ${a.time}`} onClick={() => setAlarms(alarms.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} />
        </li>
      ))}
    </ul>
  )
}

function Leaderboard() {
  const [state, setState] = useState<{ rows: any[]; error?: unknown; loading: boolean }>({ rows: [], loading: true })
  useEffect(() => {
    const load = () => topRuns().then(({ data, error }) => setState({ rows: data, error, loading: false }))
    load()
    const channel = watchRuns(load)
    return () => { channel?.unsubscribe() }
  }, [])
  if (state.loading) return <p className="muted">جارٍ التحميل...</p>
  if (state.error) return <p className="muted">الترتيب غير متاح الآن.</p>
  if (!state.rows.length) return <p className="muted">لا توجد نتائج بعد. كن أول من يكمل يومه.</p>
  return (
    <ol className="ranks">
      {state.rows.map((r, i) => (
        <li key={i} className={i < 3 ? 'top' : ''}>
          <i>{i + 1}</i>
          <span className="avatar" style={{ background: r.color }} />
          <b>{r.name}</b>
          <em dir="ltr">{Math.floor(r.duration_sec / 60)}:{String(r.duration_sec % 60).padStart(2, '0')}</em>
          <strong>{r.score}</strong>
        </li>
      ))}
    </ol>
  )
}

export function App() {
  const stage = useRef<any>(null)
  const ambience = useRef<ReturnType<typeof createAmbience>>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [inGallery, setInGallery] = useState(false)
  const [scene, setScene] = useState('bed')
  const [sound, setSound] = useState(false)
  const [settings, setSettings] = useState(false)
  const [motion, setMotion] = useState(localStorage.getItem('gn-motion') !== 'off')
  const gallery = useRef<HTMLElement>(null)

  useEffect(() => {
    createStage(document.getElementById('world') as HTMLCanvasElement)
      .then((s) => { stage.current = s; setReady(true) })
      .catch(() => { setFailed(true); setReady(true) })
    const watch = new IntersectionObserver(([e]) => setInGallery(e.isIntersecting), { threshold: 0.45 })
    watch.observe(gallery.current)
    return () => { watch.disconnect(); stage.current?.stop() }
  }, [])
  useEffect(() => { if (ready) stage.current?.select(inGallery ? scene : null) }, [ready, inGallery, scene])

  const toggleSound = () => {
    ambience.current ??= createAmbience()
    ambience.current?.set(!sound)
    setSound(!sound)
  }
  const active = SCENES.find((s) => s.id === scene)

  return (
    <>
      {!ready && <div className="loader"><Logo /><span>نبني المدينة...</span></div>}
      {failed && <p className="fallback">جهازك لا يدعم العرض ثلاثي الأبعاد، لكن بقية الصفحة تعمل.</p>}

      <nav className="bar glass">
        <a href="#home" className="brand"><Logo /></a>
        <div className="links">{NAV.map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}</div>
        <button className="lang" onClick={() => setLang(LANGS[(LANGS.indexOf(lang) + 1) % 3])} aria-label="اللغة">{lang === 'ar' ? 'FR' : lang === 'fr' ? 'EN' : 'ع'}</button>
        <button className="icon" onClick={toggleSound} aria-label="الصوت" aria-pressed={sound}>{sound ? <Volume2 /> : <VolumeX />}</button>
        <button className="icon" onClick={() => setSettings(true)} aria-label="الإعدادات"><Settings /></button>
        <a href="#vote" className="vote-pill">صوّت</a>
      </nav>

      <section id="home" className="hero">
        <div className="title">
          <h1><span>گراند</span> نواكشوط</h1>
          <p className="latin" dir="ltr">GRAND NOUAKCHOTT</p>
          <p className="tagline">يومك في نواكشوط، مغامرة بلا حدود.</p>
          <p className="tagline latin" dir="ltr">Your day in Nouakchott. An adventure without limits.</p>
          <div className="actions">
            <a className="primary" href="/play.html"><Play size={20} fill="currentColor" /> ابدأ مغامرتك</a>
            <a className="secondary glass" href="#gallery"><Compass size={20} /> استكشف اللعبة</a>
          </div>
        </div>
        <a href="#features" className="scroll" aria-label="انزل"><ChevronDown /></a>
      </section>

      <section id="features" className="block">
        <h2>مدينة تعيشها، لا تشاهدها</h2>
        <div className="grid">
          {FEATURES.map(([Icon, title, text]) => <article key={title} className="glass"><Icon /><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>

      <section id="gallery" className="gallery" ref={gallery}>
        <header key={scene} className="caption">
          <small dir="ltr">{active.tag}</small>
          <h2>{active.title}</h2>
          <p>{active.text}</p>
          <a className="primary" href="/play.html"><Play size={18} fill="currentColor" /> العب</a>
        </header>
        {scene === 'alarms' && <Alarms />}
        <div className="strip glass">
          {SCENES.map((s) => (
            <button key={s.id} aria-pressed={s.id === scene} onClick={() => setScene(s.id)}>
              <small dir="ltr">{s.tag}</small><b>{s.title}</b>
            </button>
          ))}
        </div>
      </section>

      <section id="leaderboard" className="block">
        <h2><Trophy /> أفضل الأيام</h2>
        <p className="muted">نتائج حقيقية مباشرة من Supabase.</p>
        <div className="board glass"><Leaderboard /></div>
      </section>

      <section id="vote" className="block vote">
        <h2>صوتك يجعل هذه المغامرة حقيقة.</h2>
        <p>اكتشف نواكشوط من زاوية أخرى، وادعم مشروعاً يحوّل الحياة الموريتانية اليومية إلى تجربة ثلاثية الأبعاد.</p>
        {VOTE_URL
          ? <a className="primary gold" href={VOTE_URL} target="_blank" rel="noopener noreferrer"><Vote size={20} /> صوّت للمشروع</a>
          : <><button className="primary gold" disabled><Vote size={20} /> صوّت للمشروع</button><p className="muted">رابط التصويت يُضاف حين يعلنه المنظمون.</p></>}
        <p className="closing">نراكم في شوارع نواكشوط.</p>
      </section>

      {settings && (
        <div className="modal" onClick={() => setSettings(false)}>
          <div className="panel glass" onClick={(e) => e.stopPropagation()}>
            <header><h3>الإعدادات</h3><button className="icon" onClick={() => setSettings(false)} aria-label="إغلاق"><X /></button></header>
            <label>اللغة<span className="choose">{LANGS.map((c) => <button key={c} aria-pressed={c === lang} onClick={() => setLang(c)}>{c === 'ar' ? 'العربية' : c === 'fr' ? 'Français' : 'English'}</button>)}</span></label>
            <label>الصوت<input type="checkbox" checked={sound} onChange={toggleSound} /></label>
            <label>حركة الكاميرا<input type="checkbox" checked={motion} onChange={() => { localStorage.setItem('gn-motion', motion ? 'off' : 'on'); setMotion(!motion) }} /></label>
          </div>
        </div>
      )}
    </>
  )
}
