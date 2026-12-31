import { useMemo, useState } from 'react'
import ComposterScene from './three/ComposterScene.jsx'

function Control({ id, label, value, min, max, step, format, onChange }) {
  const fill = ((value - min) / (max - min)) * 100
  return (
    <label className="compost-control" htmlFor={id}>
      <span className="compost-control-head"><span>{label}</span><output>{format(value)}</output></span>
      <input className="range" id={id} type="range" min={min} max={max} step={step} value={value}
        style={{ '--fill': `${fill}%` }} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  )
}

export default function ComposterSimulator() {
  const [settings, setSettings] = useState({ wetBuckets: 10, dryLeaves: 10, humidity: 40, stirringPerWeek: 0 })
  const update = (key) => (value) => setSettings((current) => ({ ...current, [key]: value }))

  const result = useMemo(() => {
    const { wetBuckets, dryLeaves, humidity, stirringPerWeek } = settings
    if (wetBuckets === 0 || dryLeaves === 0) {
      return { balanced: false, title: 'Campuran belum lengkap', text: 'Tambahkan sampah basah dan daun kering agar proses pengomposan dapat berjalan.' }
    }
    const ratio = dryLeaves / wetBuckets
    if (ratio < 0.5 || ratio > 1.5) {
      return { balanced: false, title: 'Seimbangkan campuran', text: 'Jaga jumlah daun kering agar mendekati jumlah sampah basah.' }
    }
    if (humidity < 35) {
      return { balanced: false, title: 'Campuran terlalu kering', text: 'Tambahkan kelembapan sedikit demi sedikit supaya proses penguraian berjalan baik.' }
    }
    if (humidity > 60) {
      return { balanced: false, title: 'Campuran terlalu basah', text: 'Tambahkan daun kering untuk membantu menyerap kelembapan berlebih.' }
    }
    if (stirringPerWeek < 3) {
      return { balanced: false, title: 'Perlu lebih sering diaduk', text: 'Aduk setidaknya 3 kali per minggu agar udara tersebar ke dalam campuran.' }
    }
    return { balanced: true, title: 'Campuran seimbang', text: 'Perkiraan kompos matang dalam 1–3 bulan.' }
  }, [settings])

  return (
    <div className="compost-simulator">
      <div className="compost-layout">
        <div className="stage compost-stage">
          <ComposterScene {...settings} />
        </div>
        <div className="compost-controls-panel">
          <div className="compost-controls">
            <Control id="compost-wet" label="Sampah basah (ember)" value={settings.wetBuckets} min={0} max={10} step={1}
              format={(value) => value} onChange={update('wetBuckets')} />
            <Control id="compost-dry" label="Daun kering (ember)" value={settings.dryLeaves} min={0} max={10} step={1}
              format={(value) => value} onChange={update('dryLeaves')} />
            <Control id="compost-humidity" label="Kelembapan (%)" value={settings.humidity} min={0} max={100} step={5}
              format={(value) => `${value}%`} onChange={update('humidity')} />
            <Control id="compost-stirring" label="Diaduk per minggu" value={settings.stirringPerWeek} min={0} max={7} step={1}
              format={(value) => value} onChange={update('stirringPerWeek')} />
          </div>
        </div>
      </div>

      <div className={`compost-result${result.balanced ? ' is-balanced' : ''}`} aria-live="polite">
        <strong>{result.title}.</strong> {result.text}
      </div>
    </div>
  )
}
