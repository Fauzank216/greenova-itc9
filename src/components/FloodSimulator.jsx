import { useState } from 'react'
import FloodScene from './three/FloodScene.jsx'

const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

function FloodControl({ id, label, value, max, unit, onChange }) {
  return (
    <label className="flood-control" htmlFor={id}>
      <span className="flood-control-head"><span>{label}</span><output>{value}{unit ? ` ${unit}` : ''}</output></span>
      <input className="range flood-range" id={id} type="range" min="0" max={max} step="1" value={value}
        style={{ '--fill': `${(value / max) * 100}%` }} onChange={(event) => onChange(Number(event.target.value))} />
      <small>Skala 0-{max}</small>
    </label>
  )
}

export default function FloodSimulator() {
  const [rain, setRain] = useState(2)
  const [trees, setTrees] = useState(3)
  const [trash, setTrash] = useState(5)
  const fullTreeCoverage = trees === 10
  const risk = Math.round(fullTreeCoverage
    ? clamp(rain * trash, 0, 100)
    : clamp(rain * 8 + trash * 5 - trees * 4, 0, 100))
  const level = risk < 34 ? 'Rendah' : risk < 67 ? 'Sedang' : 'Tinggi'
  const status = level.toLowerCase()

  let explanation = 'Pohon membantu resapan dan selokan bersih melancarkan aliran.'
  if (fullTreeCoverage && trash === 0) explanation = 'Resapan sangat baik dan selokan bersih, sehingga air terserap dan genangan tidak terbentuk.'
  else if (fullTreeCoverage) explanation = 'Resapan pohon sudah maksimal, tetapi sampah menghambat aliran selokan. Saat hujan turun, sumbatan ini meningkatkan genangan.'
  else if (trash >= 7) explanation = 'Sampah menumpuk dan menghambat aliran selokan. Bersihkan selokan agar genangan berkurang.'
  else if (level === 'Sedang') explanation = 'Risiko meningkat. Tambah pohon dan kurangi sampah di selokan agar air lebih mudah meresap dan mengalir.'
  else if (level === 'Tinggi') explanation = 'Risiko genangan tinggi. Hujan, berkurangnya area resapan, dan selokan tersumbat dapat memperparah limpasan.'

  return (
    <div className="flood-simulator">
      <div className="flood-layout">
        <div className="stage flood-stage">
          <FloodScene rain={rain} trees={trees} trash={trash} risk={risk} />
        </div>

        <div className="flood-controls-panel">
          <FloodControl id="flood-rain" label="Curah hujan" value={rain} max={10} unit="/ 10" onChange={setRain} />
          <FloodControl id="flood-trees" label="Jumlah pohon" value={trees} max={10} unit="pohon" onChange={setTrees} />
          <FloodControl id="flood-trash" label="Sampah di selokan" value={trash} max={10} unit="item" onChange={setTrash} />
        </div>
      </div>

      <div className={`flood-result risk-${status}`} aria-live="polite">
        <div className="flood-result-copy">
          <p><strong>Risiko genangan: {level.toLowerCase()}.</strong> {explanation}</p>
          <small>{fullTreeCoverage ? 'Dengan 10 pohon, indeks = curah hujan × sampah; selokan tersumbat tetap dapat memicu genangan. ' : 'Indeks = 8 × hujan + 5 × sampah − 4 × pohon. '}Nilai dibatasi 0–100 dan bukan perhitungan hidrologi.</small>
        </div>
        <div className="flood-risk-meter" aria-label={`Indeks ilustratif ${risk} dari 100`}>
          <span>Indeks ilustratif</span>
          <strong>{risk}/100</strong>
          <div className="flood-risk-track"><span style={{ width: `${risk}%` }} /></div>
        </div>
      </div>
    </div>
  )
}

