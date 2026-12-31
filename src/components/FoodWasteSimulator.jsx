import { useMemo, useState } from 'react'
import FoodWasteScene from './three/FoodWasteScene.jsx'

const FOOD_COST_PER_KG = 25000
const DAILY_VISITORS = [60, 80, 100, 120]
const currency = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const decimal = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 })

function getDailyChallenge() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).formatToParts(new Date())
  const day = Number(parts.find((part) => part.type === 'day').value)
  const month = Number(parts.find((part) => part.type === 'month').value)
  const year = Number(parts.find((part) => part.type === 'year').value)
  const dayNumber = Math.floor(Date.UTC(year, month - 1, day) / 86400000)
  const date = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  return { visitors: DAILY_VISITORS[dayNumber % DAILY_VISITORS.length], date }
}

function Control({ id, label, value, min, max, step, format, onChange }) {
  return (
    <label className="food-control" htmlFor={id}>
      <span className="food-control-head"><span>{label}</span><output>{format(value)}</output></span>
      <input className="range" id={id} type="range" min={min} max={max} step={step} value={value}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` }} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  )
}

export default function FoodWasteSimulator() {
  const challenge = useMemo(getDailyChallenge, [])
  const [settings, setSettings] = useState(() => ({
    students: challenge.visitors,
    portions: challenge.visitors,
    portionGrams: 300,
    unfinishedPercent: 15,
  }))
  const update = (key) => (value) => setSettings((current) => ({ ...current, [key]: value }))

  const preparedKg = settings.portions * settings.portionGrams / 1000
  const mealsServed = Math.min(settings.students, settings.portions)
  const shortfall = Math.max(0, settings.students - settings.portions)
  const excessPortions = Math.max(0, settings.portions - settings.students)
  const leftoversKg = (excessPortions + mealsServed * settings.unfinishedPercent / 100) * settings.portionGrams / 1000
  const recyclableKg = settings.portions * 0.018
  const wasteShare = preparedKg > 0 ? leftoversKg / preparedKg : 0
  const fulfillment = settings.students > 0 ? mealsServed / settings.students : 0
  const wasteControl = preparedKg > 0 ? 1 - wasteShare : 0
  const efficiencyScore = Math.round((fulfillment * 55 + wasteControl * 45) * 100) / 100
  const challengePassed = shortfall === 0 && wasteShare <= 0.1
  const challengeMessage = challengePassed
    ? 'Tantangan tercapai: semua siswa terlayani dan sisa makanan terkendali.'
    : shortfall > 0
      ? `${shortfall} siswa belum mendapat porsi. Tambah porsi sebelum mengejar target pengurangan sisa.`
      : wasteShare > 0.1
        ? 'Sisa makanan masih di atas target 10%. Sesuaikan porsi atau jumlah makanan yang tidak habis.'
        : 'Porsi sudah pas dan sisa terkendali. Pertahankan pemilahan sampah organik dan daur ulang.'

  return (
    <div className="food-simulator">
      <div className="food-layout">
        <div className="stage food-stage">
          <FoodWasteScene {...settings} />
        </div>

        <div className="food-controls-panel">
          <div className="food-challenge">
            <span className="food-kicker">Tantangan hari ini ? {challenge.date}</span>
            <h3>Layani {challenge.visitors} siswa tanpa banyak sisa</h3>
            <p>Semua siswa kebagian dan sisa makanan maksimal 10% dari makanan yang disiapkan.</p>
          </div>

          <div className="food-controls">
            <Control id="food-students" label="Siswa yang datang" value={settings.students} min={20} max={200} step={10}
              format={(value) => `${value} siswa`} onChange={update('students')} />
            <Control id="food-portions" label="Porsi yang disiapkan" value={settings.portions} min={0} max={240} step={5}
              format={(value) => `${value} porsi`} onChange={update('portions')} />
            <Control id="food-portion-size" label="Ukuran setiap porsi" value={settings.portionGrams} min={150} max={500} step={25}
              format={(value) => `${value} g`} onChange={update('portionGrams')} />
            <Control id="food-unfinished" label="Bagian yang tidak dihabiskan" value={settings.unfinishedPercent} min={0} max={60} step={5}
              format={(value) => `${value}%`} onChange={update('unfinishedPercent')} />
          </div>
        </div>
      </div>

      <div className={`food-challenge-result${challengePassed ? ' is-won' : ''}`} aria-live="polite">
        <strong>{challengePassed ? 'Tantangan berhasil' : 'Target tantangan'}</strong>
        <span>{challengeMessage}</span>
      </div>

      <dl className="food-metrics" aria-label="Hasil simulasi kantin">
        <div><dt>Makanan terbuang</dt><dd>{decimal.format(leftoversKg)} kg</dd></div>
        <div><dt>Estimasi kerugian biaya</dt><dd>{currency.format(leftoversKg * FOOD_COST_PER_KG)}</dd></div>
        <div><dt>Sampah organik terbuang</dt><dd>{decimal.format(leftoversKg)} kg</dd></div>
        <div><dt>Sampah daur ulang terbuang</dt><dd>{decimal.format(recyclableKg)} kg</dd></div>
        <div className="food-score"><dt>Skor efisiensi kantin</dt><dd>{Math.round(efficiencyScore)}<small>/100</small></dd></div>
      </dl>
      <p className="note food-assumption">Perkiraan biaya memakai asumsi Rp25.000 per kg makanan. Sampah daur ulang memakai asumsi kemasan 18 g per porsi. {shortfall > 0 ? `Masih ada ${shortfall} siswa yang belum terlayani.` : 'Semua siswa mendapat porsi.'}</p>
    </div>
  )
}
