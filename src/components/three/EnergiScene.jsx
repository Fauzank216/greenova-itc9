import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal, useFrame } from '@react-three/fiber'
import { Html, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { ENERGIES } from '../../data/energy.js'
import Stage3D, { asset, Model } from './Stage3D.jsx'

const files = {
  surya: '02-energi-surya.glb',
  angin: '03-energi-angin.glb',
  hidro: '04-energi-hidro.glb',
  biomassa: '05-energi-biomassa.glb',
  geotermal: '06-energi-geotermal.glb',
  pltsa: 'sampah_pltsa.glb',
  laut: 'ombak_dan_pasang_surut_plto_pltps.glb',
}
const maxYaw = { hidro: 0.95, geotermal: 1.2, pltsa: 1.1, laut: 1.1 }

function EnergyPins({ file, steps, activePin, onPinSelect }) {
  const { scene } = useGLTF(asset(file))
  const anchors = useMemo(() => steps.map((step, index) => ({
    step,
    index,
    target: scene.getObjectByName(step.anchor),
  })).filter(({ target }) => target), [scene, steps])

  return anchors.map(({ step, index, target }) => (
    <Fragment key={`${file}-${step.anchor}`}>
      {createPortal(
        <Html center zIndexRange={[30, 0]}>
          <button
            className={`stage-pin energy-model-pin${activePin === index ? ' is-selected' : ''}`}
            type="button"
            aria-label={`Langkah ${index + 1}: ${step.judul}`}
            aria-pressed={activePin === index}
            onClick={(event) => {
              event.stopPropagation()
              onPinSelect(index)
            }}
          />
        </Html>,
        target,
      )}
    </Fragment>
  ))
}

function AnimatedEnergyModel({ source, power, visible, activePin, onPinSelect, onExitComplete, transitionRef }) {
  const group = useRef(null)
  const progress = transitionRef
  const [displaySource, setDisplaySource] = useState(source)
  const [phase, setPhase] = useState(visible ? 'enter' : 'exit')
  const exitReported = useRef(false)
  const reduceMotion = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    exitReported.current = false
    if (!visible) {
      setPhase('exit')
      return
    }
    if (source !== displaySource) {
      setPhase('exit')
      return
    }
    setPhase((current) => current === 'exit' ? 'enter' : current)
  }, [source, visible, displaySource])

  useFrame((_, delta) => {
    const direction = phase === 'enter' ? 1 : -1
    const amount = reduceMotion ? 1 : delta * (direction > 0 ? 1.65 : 2.1)
    progress.current = THREE.MathUtils.clamp(progress.current + amount * direction, 0, 1)
    const eased = progress.current ** 2 * (3 - 2 * progress.current)
    if (group.current) {
      group.current.scale.setScalar(Math.max(eased, 0.001))
      group.current.position.y = (1 - eased) * -0.48
      group.current.rotation.y = (1 - eased) * -0.9
    }

    if (phase !== 'exit' || progress.current > 0.001) return
    if (visible && source !== displaySource) {
      setDisplaySource(source)
      setPhase('enter')
      return
    }
    if (!visible && !exitReported.current) {
      exitReported.current = true
      onExitComplete?.()
    } else if (visible) {
      setPhase('enter')
    }
  })

  const energy = ENERGIES.find((item) => item.id === displaySource)
  return (
    <group ref={group}>
      <Model key={displaySource} file={files[displaySource]} energyType={displaySource}
        energyPower={displaySource === source ? power : 0} />
      <EnergyPins key={`pins-${displaySource}`} file={files[displaySource]} steps={energy.alurKerja}
        activePin={displaySource === source ? activePin : null} onPinSelect={onPinSelect} />
    </group>
  )
}

export default function EnergiScene({ source, power = 0, visible = true, focus, activePin = null, onPinSelect, onExitComplete }) {
  const labels = { pltsa: 'pembangkit listrik tenaga sampah', laut: 'pembangkit listrik tenaga ombak dan pasang surut' }
  const transitionRef = useRef(visible ? 0 : 1)
  return (
    <Stage3D label={`Model 3D ${labels[source] || `energi ${source}`}`} position={[0, 4.2, 15.5]} target={[0, 0, 0]}
      interactive focus={focus}
      cloudStyle="energy-template" sunIntensity={2.15} skyIntensity={0.78}
      toneMapping={THREE.NeutralToneMapping} toneMappingExposure={0.98}
      fov={32} aspect={1.22} shadow={6} maxYaw={maxYaw[source]}>
      <AnimatedEnergyModel source={source} power={power} visible={visible} activePin={activePin}
        onPinSelect={onPinSelect} onExitComplete={onExitComplete} transitionRef={transitionRef} />
    </Stage3D>
  )
}
