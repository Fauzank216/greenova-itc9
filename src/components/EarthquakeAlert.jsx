import { useEffect, useRef, useState } from 'react'

const BMKG_EARTHQUAKE_URL = 'https://www.bmkg.go.id/publik/gempa'
const REFRESH_MS = 2 * 60 * 1000

export default function EarthquakeAlert() {
  const [earthquake, setEarthquake] = useState(null)
  const hasEarthquake = useRef(false)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    let active = true
    let controller
    const load = async () => {
      controller?.abort()
      controller = new AbortController()
      try {
        const response = await fetch(BMKG_EARTHQUAKE_URL, { signal: controller.signal, headers: { Accept: 'application/json' } })
        if (!response.ok) throw new Error(`BMKG request failed: ${response.status}`)
        const payload = await response.json()
        const latest = payload?.Infogempa?.gempa
        if (!latest) throw new Error('BMKG earthquake data is missing')
        if (!active) return
        setEarthquake(latest)
        hasEarthquake.current = true
        setStatus('ready')
      } catch (error) {
        if (!active || error.name === 'AbortError') return
        setStatus(hasEarthquake.current ? 'stale' : 'error')
      }
    }
    load()
    const interval = window.setInterval(load, REFRESH_MS)
    return () => {
      active = false
      window.clearInterval(interval)
      controller?.abort()
    }
  }, [])

  const felt = Boolean(earthquake?.Potensi && /dirasakan/i.test(earthquake.Potensi))
  const message = earthquake
    ? `Gempa terbaru: magnitudo ${earthquake.Magnitude}. ${earthquake.Wilayah}. ${earthquake.Tanggal}, ${earthquake.Jam}. Kedalaman ${earthquake.Kedalaman}. ${earthquake.Potensi ?? ''}`
    : status === 'loading' ? 'Mengambil informasi gempa terbaru dari BMKG...' : 'Data gempa BMKG belum dapat dimuat. Silakan coba perbarui.'

  return (
    <aside className={`earthquake-ticker${felt ? ' is-felt' : ''}`} aria-label="Informasi gempa terbaru dari BMKG">
      <div className="earthquake-ticker-label">
        <span className="earthquake-live-dot" aria-hidden="true" />
        <strong>Gempa BMKG</strong>
        {felt && <span className="earthquake-badge">Dirasakan</span>}
      </div>
      <div className="earthquake-ticker-window" aria-label={message} aria-live="off">
        <div className="earthquake-ticker-track">
          <span>{message}</span>
          <span aria-hidden="true">{message}</span>
        </div>
      </div>
      <a className="earthquake-source" href="https://www.bmkg.go.id/data/gempabumi" target="_blank" rel="noreferrer">BMKG</a>
    </aside>
  )
}
