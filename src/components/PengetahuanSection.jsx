import { useEffect } from 'react'
import { initKnowledge } from '../three/feature-knowledge.js'
import { initQuiz } from '../three/feature-quiz.js'

export default function PengetahuanSection() {
  useEffect(() => {
    initKnowledge()
    initQuiz()
  }, [])

  return (
    <section className="section">
      <div className="container">
        <header className="section-head reveal">
          <h2>Pusat pengetahuan</h2>
          <p>Artikel pendek tentang energi, sampah, dan lingkungan, lengkap dengan kuis untuk menguji pemahamanmu.</p>
        </header>

        <div className="search">
          <label className="sr-only" htmlFor="article-search">Cari materi</label>
          <input className="input search-input" id="article-search" type="search" autoComplete="off"
            placeholder="Cari materi, misal: plastik, surya, kompos" />
          <div className="pills" id="article-filter" role="group" aria-label="Filter kategori" />
        </div>
        <p className="note article-count" id="article-count" aria-live="polite" />
        <ul className="article-list" id="article-list" />
        <button className="button button-line article-more" id="article-more" type="button" hidden>Lihat selengkapnya</button>
        <div className="empty" id="article-empty" hidden>
          <h3>Belum ada artikel yang cocok</h3>
          <p>Coba kata lain yang lebih umum, misalnya listrik atau sampah.</p>
          <button className="button button-line" id="article-reset" type="button">Reset Pencarian</button>
        </div>

        <dialog className="dialog reader" id="reader" aria-labelledby="reader-title">
          <div className="reader-content" id="reader-content">
            <p className="article-meta" id="reader-meta" />
            <h2 id="reader-title" />
            <div className="reader-body" id="reader-body" />
            <ul className="tags reader-tags" id="reader-tags" aria-label="Cari tag terkait" />
          </div>
          <button className="button button-line" id="reader-close" type="button">Tutup</button>
          <button className="button" id="reader-next" type="button">Artikel berikutnya</button>
        </dialog>

        <div className="block" id="kuis">
          <header className="section-head reveal">
            <h2>Kuis singkat</h2>
            <p>Delapan soal tentang energi, sampah, dan listrik. Setiap jawaban langsung disertai pembahasan.</p>
          </header>
          <div className="quiz">
            <div className="quiz-status">
              <span id="quiz-progress" />
              <span id="quiz-score" />
            </div>
            <span className="meter"><span id="quiz-bar" /></span>
            <div className="quiz-panel" id="quiz-panel" />
          </div>
        </div>
      </div>
    </section>
  )
}

