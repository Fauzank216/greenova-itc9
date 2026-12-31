import { useEffect } from 'react'
import { initWaste } from '../three/feature-waste.js'
import { initGame } from '../three/feature-game.js'
import FoodWasteSimulator from './FoodWasteSimulator.jsx'
import FloodSimulator from './FloodSimulator.jsx'

export default function LingkunganSection() {
  useEffect(() => {
    initWaste()
    initGame()
  }, [])

  return (
    <section className="section">
      <div className="container">
        <header className="section-head reveal">
          <h2>Pilah sampah</h2>
          <p>Sebagian bisa jadi kompos, sebagian jadi barang baru, dan sebagian berbahaya kalau dibuang sembarangan. Kenali dulu empat kelompoknya.</p>
        </header>

        <div className="waste-grid" id="waste-categories" />

        <div className="block" id="game">
          <header className="section-head reveal">
            <h2>Game pilah sampah</h2>
            <p>Seret sampahnya ke tong yang tepat. Kamu juga bisa mengeklik tong 3D atau tombol di bawahnya.</p>
          </header>

          <div className="stage game-stage" id="game-stage">
            <div className="game-hud">
              <div className="game-status">
                <span id="game-progress" />
                <span>Skor <strong id="game-score">0</strong></span>
              </div>
              <span className="meter"><span id="game-bar" /></span>
              <p className="game-item">Buang <strong id="game-item" /> ke mana?</p>
            </div>
          </div>

          <div className="game-choices" id="game-choices" role="group" aria-label="Pilih kategori sampah" />

          <div className="game-panel" aria-live="polite">
            <p className="note" id="game-hint">Pilih satu kategori. Penjelasannya muncul setelah kamu menjawab.</p>
            <div className="feedback" id="game-feedback" hidden>
              <div>
                <h3 id="game-feedback-title" />
                <p id="game-feedback-text" />
              </div>
              <button className="button" id="game-next" type="button">Soal berikutnya</button>
            </div>
          </div>
        </div>

        <div className="block" id="kantin-tanpa-sisa">
          <header className="section-head reveal">
            <h2>Kantin tanpa sisa</h2>
            <p>Atur jumlah porsi dan kebiasaan makan siswa. Lihat dampaknya pada sisa makanan, biaya, serta kompos.</p>
          </header>
          <FoodWasteSimulator />
        </div>

        <div className="block" id="simulator-cegah-banjir">
          <header className="section-head reveal">
            <h2>Cegah banjir</h2>
            <p>Lihat pengaruh hujan, pohon, dan sampah di selokan terhadap risiko genangan.</p>
          </header>
          <FloodSimulator />
        </div>

        <dialog className="dialog result" id="game-result" aria-labelledby="game-result-title">
          <svg className="medal" viewBox="0 0 132 132" aria-hidden="true">
            <path className="medal-ribbon" d="M38 69h56l12 53-38-19-38 19z" />
            <circle className="medal-ring" cx="66" cy="55" r="43" />
            <circle className="medal-face" cx="66" cy="55" r="32" />
            <path className="medal-leaf" d="M66 73c0-18 8-29 22-35-2 20-9 31-22 34m0 1c0-12-6-20-20-24 2 15 9 23 20 23" />
          </svg>
          <h2 id="game-result-title">Permainan selesai</h2>
          <p id="result-badge" />
          <p id="result-message" />
          <dl className="result-numbers">
            <div><dt>Skor</dt><dd id="result-score" /></div>
            <div><dt>Ketepatan</dt><dd id="result-accuracy" /></div>
          </dl>
          <div className="result-review" id="result-review" />
          <button className="button button-sun" id="game-again" type="button">Main lagi</button>
          <button className="button button-line" id="game-close" type="button">Tutup</button>
        </dialog>

        <div className="block">
          <header className="section-head reveal">
            <h2>Panduan lingkungan bersih</h2>
            <p>Enam kebiasaan yang bisa langsung dicoba di rumah, sekolah, dan lingkungan sekitar.</p>
          </header>
          <div className="guide-video">
            <video controls preload="metadata" playsInline aria-label="Video panduan lingkungan bersih">
              <source src="/video/Video-panduan.mp4" type="video/mp4" />
              Browser kamu tidak mendukung pemutaran video.
            </video>
          </div>
          <div className="accordion" id="clean-guides" />
        </div>
      </div>
    </section>
  )
}
