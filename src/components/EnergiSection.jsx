import EnergiScene from './three/EnergiScene.jsx'
import { useState } from 'react'

const sources = [['surya', 'Surya'], ['angin', 'Angin'], ['hidro', 'Air'], ['biomassa', 'Biomassa'], ['geotermal', 'Panas bumi']]

export default function EnergiSection(){
    const [source, setSource] = useState('surya')
    return (
    <section className="section section-alt" id="energi" data-nav>
    <div className="container">
        <header className="section-head reveal">
        <h2>Energi terbarukan</h2>
        <p>Pilih satu sumber energi, atur kekuatannya, lalu lihat bagaimana gerak alam berubah menjadi listrik.</p>
        </header>

        <div className="pills" id="energy-tabs" role="group" aria-label="Pilih sumber energi">
          {sources.map(([id, name]) => (
            <button key={id} type="button" className="pill" aria-pressed={source === id} onClick={() => setSource(id)}>{name}</button>
          ))}
        </div>

        <div className="energy-layout">
        <div className="stage energy-stage" id="energy-stage">
          <EnergiScene source={source} />
        </div>
        <div className="energy-side">
            <div className="energy-intro">
            <h3 id="energy-name"></h3>
            <p className="lead" id="energy-tagline"></p>
            </div>
            <div className="energy-control">
            <div className="control-head">
                <label for="energy-level" id="energy-level-label"></label>
                <output id="energy-value" for="energy-level"></output>
            </div>
            <input className="range" id="energy-level" type="range" />
            <div className="power">
                <span className="power-label">Daya listrik</span>
                <strong id="energy-power">0%</strong>
                <span className="meter"><span id="energy-meter"></span></span>
            </div>
            <p className="note" id="energy-note" aria-live="polite"></p>
            </div>
        </div>
        </div>

        <div className="energy-detail" id="energy-detail" aria-live="polite"></div>

        <div className="block reveal">
        <h3 className="block-title">Perbandingan sumber energi</h3>
        <div className="table-wrap" tabindex="0" role="region" aria-label="Tabel perbandingan sumber energi">
            <table className="table">
            <thead>
                <tr><th scope="col">Sumber</th><th scope="col">Ketersediaan</th><th scope="col">Skala</th><th scope="col">Biaya awal</th><th scope="col">Tantangan utama</th></tr>
            </thead>
            <tbody id="energy-table"></tbody>
            </table>
        </div>
        <p className="note">Perbandingan kualitatif yang disederhanakan. Kondisi nyata bergantung pada lokasi.</p>
        </div>
    </div>
    </section>
    )
}
