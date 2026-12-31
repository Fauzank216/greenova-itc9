import { useEffect, useMemo } from 'react'
import { useAnimations, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Stage3D, { asset } from './Stage3D.jsx'

const MODEL = 'kantin-tanpa-sisa.glb'
const portionNames = Array.from({ length: 6 }, (_, index) => `Porsi_0${index + 1}`)
const servingNames = ['Sajian_01', 'Sajian_02', 'Sajian_03']

function KantinModel({ students, portions, portionGrams, unfinishedPercent }) {
  const { scene, animations } = useGLTF(asset(MODEL))
  const model = useMemo(() => scene.clone(true), [scene])
  const { actions } = useAnimations(animations, model)
  const nodes = useMemo(() => {
    const found = new Map()
    model.traverse((node) => found.set(node.name, node))
    return found
  }, [model])
  const recycleBadge = useMemo(() => {
    const badge = new THREE.Group()
    const disk = new THREE.Mesh(new THREE.CircleGeometry(0.23, 32), new THREE.MeshBasicMaterial({ color: '#f4f5e7', side: THREE.DoubleSide }))
    disk.position.z = 0.012
    const bottleShape = new THREE.Shape()
    bottleShape.moveTo(-0.055, -0.12)
    bottleShape.lineTo(0.055, -0.12)
    bottleShape.lineTo(0.055, 0.055)
    bottleShape.lineTo(0.032, 0.09)
    bottleShape.lineTo(0.032, 0.13)
    bottleShape.lineTo(-0.032, 0.13)
    bottleShape.lineTo(-0.032, 0.09)
    bottleShape.lineTo(-0.055, 0.055)
    bottleShape.closePath()
    const bottle = new THREE.Mesh(new THREE.ShapeGeometry(bottleShape), new THREE.MeshBasicMaterial({ color: '#177958', side: THREE.DoubleSide }))
    bottle.position.z = 0.02
    badge.add(disk, bottle)
    return badge
  }, [])
  const baseScales = useMemo(() => {
    const found = new Map()
    ;[...portionNames, ...servingNames, 'Isi_Organik', 'Isi_Komposter'].forEach((name) => {
      const node = nodes.get(name)
      if (node) found.set(name, node.scale.clone())
    })
    return found
  }, [nodes])

  const preparedKg = portions * portionGrams / 1000
  const served = Math.min(students, portions)
  const excess = Math.max(0, portions - students)
  const wasteKg = (excess + served * unfinishedPercent / 100) * portionGrams / 1000
  const wasteShare = preparedKg > 0 ? THREE.MathUtils.clamp(wasteKg / preparedKg, 0, 1) : 0
  const serviceShare = students > 0 ? THREE.MathUtils.clamp(served / students, 0, 1) : 0
  const stockShare = students > 0 ? THREE.MathUtils.clamp(portions / students, 0, 1.4) : 0

  useEffect(() => {
    const recyclingBin = nodes.get('Organik')
    if (!recyclingBin) return undefined
    recycleBadge.position.set(0, 0.55, 0.62)
    recyclingBin.add(recycleBadge)
    return () => recyclingBin.remove(recycleBadge)
  }, [nodes, recycleBadge])

  useEffect(() => {
    Object.values(actions).forEach((action) => action.stop())
    actions.Uap_Loop?.play()
    ;['Porsi_Berkurang', 'Tutup_Komposter_Gerak'].forEach((name) => {
      const action = actions[name]
      if (!action) return
      action.reset()
      action.setLoop(THREE.LoopOnce, 1)
      action.clampWhenFinished = true
      action.play()
      action.paused = true
    })
    return () => Object.values(actions).forEach((action) => action.stop())
  }, [actions])

  useFrame(() => {
    const portionScale = portionGrams / 300
    portionNames.forEach((name, index) => {
      const node = nodes.get(name)
      const base = baseScales.get(name)
      if (!node || !base) return
      node.visible = index < Math.round(serviceShare * portionNames.length)
      node.scale.set(base.x * portionScale, base.y * portionScale, base.z * portionScale)
    })

    servingNames.forEach((name) => {
      const node = nodes.get(name)
      const base = baseScales.get(name)
      if (!node || !base) return
      node.visible = portions > 0
      node.scale.set(base.x * portionScale, base.y * portionScale * (0.2 + stockShare * 0.8), base.z * portionScale)
    })

    const organicFill = THREE.MathUtils.clamp(wasteShare / 0.4, 0, 1)
    ;[['Isi_Organik', 0], ['Isi_Komposter', organicFill]].forEach(([name, amount]) => {
      const node = nodes.get(name)
      const base = baseScales.get(name)
      if (!node || !base) return
      node.visible = amount > 0.015
      node.scale.set(base.x, base.y * Math.max(0.03, amount), base.z)
    })

    const scraps = nodes.get('Sisa_makanan')
    if (scraps) scraps.visible = false

    const actionProgress = {
      Porsi_Berkurang: 1 - unfinishedPercent / 100,
      Tutup_Komposter_Gerak: organicFill > 0.05 ? 1 : 0,
    }
    Object.entries(actionProgress).forEach(([name, progress]) => {
      const action = actions[name]
      if (!action) return
      action.time = action.getClip().duration * THREE.MathUtils.clamp(progress, 0, 1)
    })
  })

  return <primitive object={model} dispose={null} />
}

export default function FoodWasteScene(props) {
  return (
    <Stage3D label="Model 3D simulasi kantin tanpa sisa" position={[0, 5.6, 11.5]} target={[0, 1.15, 0]} fov={38}
      aspect={1.05} shadow={6} sunIntensity={2.05} skyIntensity={0.62}>
      <KantinModel {...props} />
    </Stage3D>
  )
}
