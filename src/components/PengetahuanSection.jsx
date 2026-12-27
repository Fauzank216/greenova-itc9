export default function PengetahuanSection(){
    return (
<section className="section" id="pengetahuan" data-nav>
  <div className="container">
    <header className="section-head reveal">
      <h2>Pusat pengetahuan</h2>
      <p>Artikel pendek tentang energi, sampah, dan lingkungan, lengkap dengan kuis untuk menguji pemahamanmu.</p>
    </header>

    <div className="search">
      <label className="sr-only" for="article-search">Cari materi</label>
      <input className="input search-input" id="article-search" type="search"
        placeholder="Cari materi, misal: plastik, surya, kompos" autocomplete="off" />
      <div className="pills" id="article-filter" role="group" aria-label="Filter kategori"></div>
    </div>
    <p className="note article-count" id="article-count" aria-live="polite"></p>
    <ul className="article-list" id="article-list"></ul>
    <div className="empty" id="article-empty" hidden>
      <h3>Belum ada artikel yang cocok</h3>
      <p>Coba kata lain yang lebih umum, misalnya listrik atau sampah.</p>
      <button className="button button-line" id="article-reset" type="button">Reset Pencarian</button>
    </div>

    <div className="block" id="kuis">
      <header className="section-head reveal">
        <h2>Kuis singkat</h2>
        <p>Delapan soal tentang energi, sampah, dan listrik. Setiap jawaban langsung disertai pembahasan.</p>
      </header>
      <div className="quiz">
        <div className="quiz-status">
          <span id="quiz-progress"></span>
          <span id="quiz-score"></span>
        </div>
        <span className="meter"><span id="quiz-bar"></span></span>
        <div className="quiz-panel" id="quiz-panel"></div>
      </div>
    </div>
  </div>
</section>
    )
}