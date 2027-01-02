import { useEffect, useState } from 'react'
import { ENERGIES } from '../data/energy.js'
import { initEnergy } from '../three/feature-energy.js'
import EnergiScene from './three/EnergiScene.jsx'

export default function EnergiSection() {
  const [model, setModel] = useState({ source: 'surya', power: 0, selectedPin: null })
  const [glbScene, setGlbScene] = useState(null)

  useEffect(() => {
    const handleControl = (event) => {
      const { source } = event.detail
      setModel((current) => ({
        ...event.detail,
        selectedPin: current.source === source ? current.selectedPin : null,
      }))
      if (source === 'pltsa' || source === 'laut') {
        setGlbScene({ source, visible: true })
      } else {
        setGlbScene((current) => current ? { ...current, visible: false } : null)
      }
    }
    document.addEventListener('energycontrol', handleControl)
    initEnergy()
    return () => document.removeEventListener('energycontrol', handleControl)
  }, [])

  const usesGlb = model.source === 'pltsa' || model.source === 'laut'
  const activeEnergy = ENERGIES.find((item) => item.id === model.source)
  const guide = usesGlb ? activeEnergy.alurKerja : null
  const selectPin = (index) => setModel((current) => ({ ...current, selectedPin: index }))
  const pinFocus = model.selectedPin === null ? undefined : guide?.[model.selectedPin].focus
  const closePinModal = () => setModel((current) => ({ ...current, selectedPin: null }))

  useEffect(() => {
    if (model.selectedPin === null) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setModel((current) => ({ ...current, selectedPin: null }))
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [model.selectedPin])

  return (
    <section className="section section-alt">
      <div className="container">
        <header className="section-head reveal">
          <h2>Energi terbarukan</h2>
          <p>Pilih satu sumber energi, atur kekuatannya, lalu lihat bagaimana gerak alam berubah menjadi listrik.</p>
        </header>

        <div className="pills" id="energy-tabs" role="group" aria-label="Pilih sumber energi" />

        <div className="energy-layout">
          <div className="stage energy-stage" id="energy-stage"
            onClick={(event) => {
              if (model.selectedPin !== null && !event.target.closest?.('.energy-pin-popup')) closePinModal()
            }}>
            <div id="energy-procedural-stage" className="energy-procedural-stage" style={{ position: 'absolute', inset: 0 }} hidden={glbScene !== null} />
            {glbScene && <EnergiScene source={glbScene.source} power={usesGlb ? model.power : 0} visible={glbScene.visible}
              focus={usesGlb ? pinFocus : undefined} activePin={usesGlb ? model.selectedPin : null}
              onPinSelect={selectPin} onExitComplete={() => setGlbScene((current) => current?.visible ? current : null)} />}
            {guide && model.selectedPin !== null && (
              <div className="stage-popup energy-pin-popup" role="dialog" aria-modal="false"
                aria-labelledby="energy-pin-popup-title">
                <h3 id="energy-pin-popup-title">Langkah {model.selectedPin + 1}. {guide[model.selectedPin].judul}</h3>
                <p>{guide[model.selectedPin].teks}</p>
                <button className="popup-close" type="button" aria-label="Tutup penjelasan pin" onClick={closePinModal} />
              </div>
            )}
          </div>
          <div className="energy-side">
            <div className="energy-intro">
              <h3 id="energy-name" />
              <p className="lead" id="energy-tagline" />
            </div>
            <div className="energy-control">
              <div className="control-head">
                <label htmlFor="energy-level" id="energy-level-label" />
                <output id="energy-value" htmlFor="energy-level" />
              </div>
              <input className="range" id="energy-level" type="range" aria-label="Atur kekuatan sumber energi" />
              <div className="power">
                <span className="power-label">Daya listrik</span>
                <strong id="energy-power">0%</strong>
                <span className="meter"><span id="energy-meter" /></span>
              </div>
              <p className="note" id="energy-note" aria-live="polite" />
            </div>
          </div>
        </div>

        <div className="energy-detail" id="energy-detail" aria-live="polite" />

        <div className="block reveal">
          <h3 className="block-title">Perbandingan sumber energi</h3>
          <div className="table-wrap" tabIndex="0" role="region" aria-label="Tabel perbandingan sumber energi">
            <table className="table">
              <thead>
                <tr><th scope="col">Sumber</th><th scope="col">Ketersediaan</th><th scope="col">Skala</th><th scope="col">Biaya awal</th><th scope="col">Tantangan utama</th></tr>
              </thead>
              <tbody id="energy-table" />
            </table>
          </div>
          <p className="note">Perbandingan kualitatif yang disederhanakan. Kondisi nyata bergantung pada lokasi.</p>
        </div>
      </div>
    </section>
  )
}
