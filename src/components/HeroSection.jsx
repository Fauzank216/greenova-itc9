import { lazy, Suspense, useEffect, useState } from 'react'

const IslandScene = lazy(() => import('./three/IslandScene.jsx'))
const WeatherWidget = lazy(() => import('./WeatherWidget.jsx'))

function wibHour() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
  const hour = Number(parts.find((part) => part.type === 'hour').value)
  const minute = Number(parts.find((part) => part.type === 'minute').value)
  return hour + minute / 60
}

function periodName(hour) {
  if (hour < 5) return 'Malam'
  if (hour < 11) return 'Pagi'
  if (hour < 15) return 'Siang'
  if (hour < 18) return 'Sore'
  return 'Malam'
}

function accentColor(hour) {
  if (hour < 5 || hour >= 19) return '#8bbcff'
  if (hour >= 16 && hour < 19) return '#ff985f'
  return '#f2b705'
}

function skyColors(hour) {
  if (hour < 5 || hour >= 19) return ['#10243c', '#263b56']
  if (hour < 7) return ['#f29a74', '#f9d6a2']
  if (hour < 16) return ['#9ed8ed', '#e6f4df']
  if (hour < 19) return ['#f28b61', '#f6c590']
  return ['#263858', '#69789a']
}

const pins = [
  { position: [-1.75, 4.85, -2.1], title: 'Turbin angin', text: 'Angin mendorong bilah, poros berputar, lalu generator di kepala turbin menghasilkan listrik.' },
  { position: [-0.45, 0.95, 0.5], title: 'Panel surya', text: 'Sel silikon mengubah cahaya matahari langsung menjadi listrik. Malam hari produksinya nol.' },
  { position: [2.25, 2.45, -0.75], title: 'Rumah hemat energi', text: 'Rumah ini memakai listrik dari pulau. Coba hitung kebutuhan listrik rumahmu sendiri.' },
  { position: [-4.05, 0.25, 3.55], title: 'Aliran air', text: 'Air yang jatuh dari tempat tinggi menyimpan energi yang bisa memutar turbin.' },
]

export default function HeroSection() {
    const [active, setActive] = useState(null)
    const [hour, setHour] = useState(wibHour)
    const [live, setLive] = useState(true)
    useEffect(() => {
      if (!live) return undefined
      const update = () => setHour(wibHour())
      update()
      const timer = window.setInterval(update, 15000)
      return () => window.clearInterval(timer)
    }, [live])
    const [skyTop, skyBottom] = skyColors(hour)
    const clock = `${periodName(hour)}, ${String(Math.floor(hour)).padStart(2, '0')}.${String(Math.round((hour % 1) * 60)).padStart(2, '0')}${live ? ' WIB' : ''}`
    return (
    <section className="hero-section" id="beranda">
      <div className="hero">
        <div className="hero-text">
          <h1>Coba dulu, lalu pahami bumimu.</h1>
          <p>Putar turbin, pilah sampah, dan hitung listrik rumahmu lewat alat peraga 3D.</p>
          <div className="hero-actions">
            <a className="button button-sun" href="#energi">Jelajahi Energi</a>
            <a className="button button-hero" href="#simulator">Coba Simulator</a>
          </div>
          <Suspense fallback={<div className="weather-card weather-loading" aria-hidden="true" />}>
            <WeatherWidget />
          </Suspense>
        </div>
        <div className="hero-view">
          <div className="stage" id="hero-stage" style={{ '--sky-top': skyTop, '--sky-bot': skyBottom }}>
            <Suspense fallback={<p className="stage-message">Memuat model pulau 3D...</p>}>
              <IslandScene pins={pins} active={active} onPick={setActive} hour={hour} />
            </Suspense>
            {active && (
              <div className="stage-popup" role="status">
                <h3>{active.title}</h3>
                <p>{active.text}</p>
                <button className="popup-close" type="button" aria-label="Tutup penjelasan" onClick={() => setActive(null)}></button>
              </div>
            )}
          </div>
          <div className="time-control" style={{ '--time-accent': accentColor(hour) }}>
            <div className="time-head">
              <label htmlFor="hero-hour">Atur jam di pulau</label>
              <output id="hero-clock" htmlFor="hero-hour">{clock}</output>
            </div>
            <input className="range" id="hero-hour" type="range" min="0" max="23.75" step="0.25" value={hour} style={{ '--fill': `${(hour / 23.75) * 100}%` }} onChange={(event) => { setHour(Number(event.target.value)); setLive(false) }} aria-label="Atur waktu pulau" />
            <div className="time-foot">
              <p className="time-power" id="hero-power"></p>
              <button className="live-button" id="hero-live" type="button" aria-pressed={live} onClick={() => { setHour(wibHour()); setLive(true) }}>{live ? "Mengikuti jam WIB" : "Ikuti jam WIB"}</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    )
}
