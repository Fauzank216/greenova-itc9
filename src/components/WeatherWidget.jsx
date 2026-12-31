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

const temperature = (value) => `${Math.round(value)}\u00b0`

export default function WeatherWidget() {
  const [weather, setWeather] = useState(null)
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
  }, [retry])

  const condition = weather ? describeWeather(weather.weather_code) : null
  const updatedTime = weather?.time?.split('T')[1]?.slice(0, 5)

  return (
    <aside className="weather-card" aria-label="Cuaca terkini di Cimahi">
      <div className="weather-main">
        <span className="weather-icon" aria-hidden="true">{condition?.icon ?? '???'}</span>
        <div className="weather-summary">
          <div className="weather-heading">
            <strong>Cuaca Cimahi</strong>
            {weather && <span className="weather-temperature">{temperature(weather.temperature_2m)}</span>}
          </div>
          <p>{status === 'loading' ? 'Memuat kondisi cuaca...' : condition?.text ?? 'Data cuaca belum tersedia'}</p>
          {weather && <span className="weather-feels">Terasa seperti {temperature(weather.apparent_temperature)}</span>}
        </div>
      </div>

      {weather && (
        <div className="weather-details">
          <span><strong>{Number(weather.precipitation ?? 0).toLocaleString('id-ID', { maximumFractionDigits: 1 })} mm</strong> hujan</span>
          <span><strong>{Math.round(Number(weather.relative_humidity_2m ?? 0))}%</strong> kelembapan</span>
          <span><strong>{Math.round(Number(weather.wind_speed_10m ?? 0))} km/j</strong> angin</span>
        </div>
      )}

      <div className="weather-footer">
        <span>{status === 'error' ? 'Gagal mengambil data cuaca.' : status === 'stale' ? 'Menampilkan data terakhir yang berhasil dimuat.' : updatedTime ? `Diperbarui ${updatedTime} WIB` : 'Data model Open-Meteo'}</span>
        <button type="button" onClick={() => { setStatus('loading'); setRetry((value) => value + 1) }} aria-label="Perbarui cuaca Cimahi">Perbarui</button>
      </div>
      <a className="weather-source" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Sumber data: Open-Meteo</a>
    </aside>
  )
}
