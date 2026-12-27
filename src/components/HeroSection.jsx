import IslandScene from './three/IslandScene'
import { useState } from 'react'

const pins = [
  { position: [-1.75, 4.85, -2.1], title: 'Turbin angin', text: 'Angin mendorong bilah, poros berputar, lalu generator di kepala turbin menghasilkan listrik.' },
  { position: [-0.45, 0.95, 0.5], title: 'Panel surya', text: 'Sel silikon mengubah cahaya matahari langsung menjadi listrik. Malam hari produksinya nol.' },
  { position: [2.25, 2.45, -0.75], title: 'Rumah hemat energi', text: 'Rumah ini memakai listrik dari pulau. Coba hitung kebutuhan listrik rumahmu sendiri.' },
  { position: [-4.05, 0.25, 3.55], title: 'Aliran air', text: 'Air yang jatuh dari tempat tinggi menyimpan energi yang bisa memutar turbin.' },
]

export default function HeroSection() {
    const [active, setActive] = useState(null)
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
        </div>
        <div className="hero-view">
          <div className="stage" id="hero-stage">
            <IslandScene pins={pins} active={active} onPick={setActive} />
            {active && (
              <div className="stage-popup" role="status">
                <h3>{active.title}</h3>
                <p>{active.text}</p>
                <button className="popup-close" type="button" aria-label="Tutup penjelasan" onClick={() => setActive(null)}></button>
              </div>
            )}
          </div>
          <div className="time-control">
            <div className="time-head">
              <label for="hero-hour">Atur jam di pulau</label>
              <output id="hero-clock" for="hero-hour">Pagi, 09.00</output>
            </div>
            <input className="range" id="hero-hour" type="range" min="0" max="23.75" step="0.25" defaultValue="9" />
            <div className="time-foot">
              <p className="time-power" id="hero-power"></p>
              <button className="live-button" id="hero-live" type="button" aria-pressed="true">Ikut jam WIB</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    )
}