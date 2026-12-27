import LingkunganScene from './three/LingkunganScene'
export default function LingkunganSection(){
    return (
    <section className="section" id="lingkungan" data-nav>
      <div className="container">
        <header className="section-head reveal">
          <h2>Pilah sampah</h2>
          <p>Sebagian bisa jadi kompos, sebagian jadi barang baru, dan sebagian berbahaya kalau dibuang sembarangan. Kenali dulu empat kelompoknya.</p>
        </header>

        <div className="waste-grid" id="waste-categories"></div>

        <div className="block" id="game">
          <header className="section-head reveal">
            <h2>Game pilah sampah</h2>
            <p>Seret sampahnya ke tong yang tepat. Kamu juga bisa mengeklik tong 3D atau tombol di bawahnya.</p>
          </header>

          <div className="stage game-stage" id="game-stage">
            {/* <p className="stage-message">Menyiapkan game 3D</p> */}
            <LingkunganScene />
            <div className="game-hud">
              <div className="game-status">
                <span id="game-progress"></span>
                <span>Skor <strong id="game-score">0</strong></span>
              </div>
              <span className="meter"><span id="game-bar"></span></span>
              <p className="game-item">Buang <strong id="game-item"></strong> ke mana?</p>
            </div>
          </div>

          <div className="game-choices" id="game-choices" role="group" aria-label="Pilih kategori sampah"></div>

          <div className="game-panel" aria-live="polite">
            <p className="note" id="game-hint">Pilih satu kategori. Penjelasannya muncul setelah kamu menjawab.</p>
            <div className="feedback" id="game-feedback" hidden>
              <div>
                <h3 id="game-feedback-title"></h3>
                <p id="game-feedback-text"></p>
              </div>
              <button className="button" id="game-next" type="button">Soal berikutnya</button>
            </div>
          </div>
        </div>

        <div className="block">
          <header className="section-head reveal">
            <h2>Panduan lingkungan bersih</h2>
            <p>Enam kebiasaan yang bisa langsung dicoba di rumah, sekolah, dan lingkungan sekitar.</p>
          </header>
          <div className="accordion" id="clean-guides"></div>
        </div>
      </div>
    </section>
    )
}