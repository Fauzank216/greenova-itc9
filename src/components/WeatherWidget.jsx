import { useEffect, useRef, useState } from 'react'

const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=-6.8805&longitude=107.5427&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&timezone=Asia%2FJakarta&wind_speed_unit=kmh&precipitation_unit=mm'
const WEATHER_REFRESH_MS = 15 * 60 * 1000
const weatherIcon = (...codePoints) => String.fromCodePoint(...codePoints)

function describeWeather(code) {
  if (code === 0) return { icon: weatherIcon(0x2600, 0xfe0f), text: 'Cerah' }
  if (code === 1) return { icon: weatherIcon(0x1f324, 0xfe0f), text: 'Cerah berawan' }
  if (code === 2) return { icon: weatherIcon(0x26c5), text: 'Berawan sebagian' }
  if (code === 3) return { icon: weatherIcon(0x2601, 0xfe0f), text: 'Berawan' }
  if (code === 45 || code === 48) return { icon: weatherIcon(0x1f32b, 0xfe0f), text: 'Berkabut' }
  if (code >= 51 && code <= 57) return { icon: weatherIcon(0x1f326, 0xfe0f), text: 'Gerimis' }
  if (code >= 61 && code <= 67) return { icon: weatherIcon(0x1f327, 0xfe0f), text: 'Hujan' }
  if (code >= 71 && code <= 77) return { icon: weatherIcon(0x1f328, 0xfe0f), text: 'Hujan salju' }
  if (code >= 80 && code <= 82) return { icon: weatherIcon(0x1f327, 0xfe0f), text: 'Hujan lokal' }
  if (code >= 95) return { icon: weatherIcon(0x26c8, 0xfe0f), text: 'Hujan petir' }
  return { icon: weatherIcon(0x1f325, 0xfe0f), text: 'Kondisi berubah-ubah' }
}

const temperature = (value) => `${Math.round(value)}\u00b0C`

export default function WeatherWidget({ onWeather }) {
  const [weather, setWeather] = useState(null)
  const [expanded, setExpanded] = useState(false)
  const dialogRef = useRef(null)
  const hasWeather = useRef(false)
  const [status, setStatus] = useState('loading')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let active = true
    let controller
    const load = async () => {
      controller?.abort()
      controller = new AbortController()
      if (!hasWeather.current) setStatus('loading')
      try {
        const response = await fetch(WEATHER_URL, { signal: controller.signal, headers: { Accept: 'application/json' } })
        if (!response.ok) throw new Error(`Weather request failed: ${response.status}`)
        const payload = await response.json()
        if (!payload.current) throw new Error('Current weather data is missing')
        if (!active) return
        setWeather(payload.current)
        onWeather?.(payload.current)
        hasWeather.current = true
        setStatus('ready')
      } catch (error) {
        if (!active || error.name === 'AbortError') return
        setStatus(hasWeather.current ? 'stale' : 'error')
      }
    }
    load()
    const interval = window.setInterval(load, WEATHER_REFRESH_MS)
    return () => {
      active = false
      window.clearInterval(interval)
      controller?.abort()
    }
  }, [retry, onWeather])

  const condition = weather ? describeWeather(weather.weather_code) : null
  const updatedTime = weather?.time?.split('T')[1]?.slice(0, 5)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (expanded && !dialog.open) dialog.showModal()
    if (!expanded && dialog.open) dialog.close()
  }, [expanded])

  return (
    <section className={`weather-card${expanded ? ' is-expanded' : ''}`} aria-label="Cuaca terkini di Cimahi">
      <button className="weather-toggle" type="button" aria-haspopup="dialog" onClick={() => setExpanded(true)}>
          <span className="weather-icon" aria-hidden="true">{condition?.icon ?? '\u2026'}</span>
        <span className="weather-summary">
          <span className="weather-heading">
            <strong>{weather ? temperature(weather.temperature_2m) : 'Cimahi'}</strong>
            <span>{status === 'loading' ? 'Memuat cuaca\u2026' : condition?.text ?? 'Data cuaca belum tersedia'}</span>
          </span>
          <span className="weather-quick-facts">Cimahi{weather ? ` | RH ${Math.round(weather.relative_humidity_2m)}% | Angin ${Math.round(weather.wind_speed_10m)} km/j` : ''}</span>
        </span>
        <span className="weather-detail-action">Detail <span aria-hidden="true">+</span></span>
      </button>
      <dialog ref={dialogRef} className="weather-dialog" aria-labelledby="weather-dialog-title" onCancel={() => setExpanded(false)} onClick={(event) => { if (event.target === event.currentTarget) setExpanded(false) }}>
        <div className="weather-dialog-head">
          <div>
            <p className="weather-dialog-kicker">Cuaca Cimahi</p>
            <h2 id="weather-dialog-title">Detail cuaca</h2>
          </div>
          <button className="weather-dialog-close" type="button" aria-label="Tutup detail cuaca" onClick={() => setExpanded(false)}>Tutup</button>
        </div>
        {weather ? <>
          <div className="weather-dialog-condition"><span aria-hidden="true">{condition?.icon}</span><strong>{condition?.text}</strong><b>{temperature(weather.temperature_2m)}</b></div>
          <div className="weather-dialog-details">
            <div><span>Terasa seperti</span><strong>{temperature(weather.apparent_temperature)}</strong></div>
            <div><span>Curah hujan</span><strong>{Number(weather.precipitation ?? 0).toLocaleString('id-ID', { maximumFractionDigits: 1 })} mm</strong></div>
            <div><span>Kelembapan</span><strong>{Math.round(Number(weather.relative_humidity_2m ?? 0))}%</strong></div>
            <div><span>Kecepatan angin</span><strong>{Math.round(Number(weather.wind_speed_10m ?? 0))} km/j</strong></div>
          </div>
          <p className="weather-dialog-updated">Pembaruan data {updatedTime ?? '\u2014'} WIB</p>
        </> : <p>{status === 'loading' ? 'Memuat data cuaca...' : 'Data cuaca belum dapat dimuat.'}</p>}
      </dialog>
    </section>
  )
}
