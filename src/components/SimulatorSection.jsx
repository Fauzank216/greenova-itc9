import PanelSuryaScene from './three/PanelSuryaScene.jsx'
import RuanganRumahScene from './three/RuanganRumahScene.jsx'

export default function SimulatorSection(){
    return (
      <section className="section section-alt" id="simulator" data-nav>
  <div className="container">
    <header className="section-head reveal">
      <h2>Simulator panel surya</h2>
      <p>Masukkan kebutuhan listrik dan luas atap. Panel di model 3D bertambah atau berkurang mengikuti hitunganmu.</p>
    </header>

    <div className="solar-layout">
      <form className="solar-form" id="solar-form" novalidate>
        <div className="field">
          <label for="solar-need">Kebutuhan listrik (kWh per bulan)</label>
          <input className="input" id="solar-need" type="number" inputmode="decimal" min="10" max="5000" step="1"
            value="250" aria-describedby="solar-need-hint" />
          <small id="solar-need-hint" data-text="Lihat angka kWh di tagihan atau hitung di kalkulator."></small>
        </div>
        <div className="field">
          <label for="solar-roof">Luas atap tersedia (m²)</label>
          <input className="input" id="solar-roof" type="number" inputmode="decimal" min="3" max="500" step="1" value="20"
            aria-describedby="solar-roof-hint" />
          <small id="solar-roof-hint" data-text="Hitung bagian atap yang tidak terhalang bayangan."></small>
        </div>
        <div className="field">
          <label for="solar-hours">Intensitas matahari</label>
          <select className="select" id="solar-hours">
            <option value="3.5">Rendah (3,5 jam puncak)</option>
            <option value="4.5" selected>Sedang (4,5 jam puncak)</option>
            <option value="5.5">Tinggi (5,5 jam puncak)</option>
          </select>
        </div>
        <div className="field">
          <label for="solar-price">Asumsi tarif (Rp per kWh)</label>
          <input className="input" id="solar-price" type="number" inputmode="decimal" min="100" max="10000" step="1"
            value="1445" aria-describedby="solar-price-hint" />
          <small id="solar-price-hint" data-text="Tarif rumah 1.300 VA sampai 2.200 VA sekitar Rp1.445."></small>
        </div>
      </form>
      <div className="stage solar-stage" id="solar-stage">
        {/* <p className="stage-message">Menyiapkan rumah 3D</p> */}
        <PanelSuryaScene />
      </div>
    </div>

    <div className="solar-result">
      <div className="solar-numbers">
        <p className="big-number"><strong id="solar-production">0</strong> kWh per bulan</p>
        <p id="solar-summary" aria-live="polite"></p>
        <dl className="data-list">
          <div>
            <dt>Kebutuhan terpenuhi</dt>
            <dd id="solar-coverage"></dd>
          </div>
          <div>
            <dt>Hemat per bulan</dt>
            <dd id="solar-month"></dd>
          </div>
          <div>
            <dt>Hemat per tahun</dt>
            <dd id="solar-year"></dd>
          </div>
          <div>
            <dt>Panel</dt>
            <dd id="solar-panels"></dd>
          </div>
        </dl>
      </div>
      <figure className="bars">
        <figcaption>Kebutuhan dan produksi surya per bulan</figcaption>
        <div className="bar-row"><span>Kebutuhan</span><strong id="bar-need-value"></strong><span className="bar"><span
              className="bar-need" id="bar-need"></span></span></div>
        <div className="bar-row"><span>Produksi surya</span><strong id="bar-solar-value"></strong><span className="bar"><span
              className="bar-solar" id="bar-solar"></span></span></div>
        <p className="note">Asumsi: panel 550 Wp seluas 2,6 m², efisiensi sistem 80%, 30 hari per bulan. Penghematan
          dihitung dari listrik yang dipakai sendiri, tanpa menjual kelebihannya. Biaya pasang dan baterai belum
          termasuk.</p>
      </figure>
    </div>

    <div className="block" id="kalkulator">
      <header className="section-head reveal">
        <h2>Kalkulator listrik rumah</h2>
        <p>Klik alat di ruangan 3D atau tombol di tabel untuk menyalakannya. Ubah watt dan jam pakai sesuai rumahmu.</p>
      </header>

      <div className="calc-layout">
        <div className="stage room-stage" id="room-stage">
          {/* <p className="stage-message">Menyiapkan ruangan 3D</p> */}
          <RuanganRumahScene />
        </div>
        <div className="calc-side">
          <div className="calc-rows" id="calc-rows"></div>
          <dl className="calc-total" aria-live="polite">
            <div>
              <dt>Per hari</dt>
              <dd id="calc-day"></dd>
            </div>
            <div>
              <dt>Per bulan</dt>
              <dd id="calc-month"></dd>
            </div>
            <div>
              <dt>Biaya per bulan</dt>
              <dd id="calc-cost"></dd>
            </div>
          </dl>
          <button className="button" id="calc-send" type="button">Kirim ke Simulator Surya</button>
        </div>
      </div>
    </div>
  </div>
</section>
    )
}