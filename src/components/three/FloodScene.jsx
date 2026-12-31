import { useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Stage3D, { asset } from './Stage3D.jsx'

const MODEL = 'cegah-banjir.glb'
const treeNames = Array.from({ length: 10 }, (_, index) => `Pohon_${String(index + 1).padStart(2, '0')}`)
const trashNames = Array.from({ length: 10 }, (_, index) => `Sampah_${String(index + 1).padStart(2, '0')}`)
const clearWater = new THREE.Color('#62bfd0')
const muddyWater = new THREE.Color('#79543b')

function makeFloodFootprint(geometry) {
  const positions = geometry.getAttribute('position')
  const unique = new Map()
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    unique.set(`${x.toFixed(4)},${z.toFixed(4)}`, [x, z])
  }

  const points = [...unique.values()]
  const center = points.reduce((sum, point) => [sum[0] + point[0] / points.length, sum[1] + point[1] / points.length], [0, 0])
  points.sort((a, b) => Math.atan2(a[1] - center[1], a[0] - center[0]) - Math.atan2(b[1] - center[1], b[0] - center[0]))

  const shape = new THREE.Shape()
  points.forEach(([x, z], index) => {
    if (index === 0) shape.moveTo(x, z)
    else shape.lineTo(x, z)
  })
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 4 })
}

function FloodModel({ rain, trees, trash, risk }) {
  const { scene } = useGLTF(asset(MODEL))
  const model = useMemo(() => {
    const clone = scene.clone(true)
    clone.traverse((node) => {
      if (!node.isMesh || node.name !== 'Air_selokan') return
      node.material = Array.isArray(node.material)
        ? node.material.map((material) => material.clone())
        : node.material.clone()
    })
    return clone
  }, [scene])
  const nodes = useMemo(() => {
    const found = new Map()
    model.traverse((node) => found.set(node.name, node))
    return found
  }, [model])
  const baseTransforms = useMemo(() => {
    const found = new Map()
    ;['Genangan', 'Air_selokan', 'Hujan', ...trashNames].forEach((name) => {
      const node = nodes.get(name)
      if (node) found.set(name, { position: node.position.clone(), scale: node.scale.clone() })
    })
    return found
  }, [nodes])
  const floodGeometry = useMemo(() => {
    const puddle = nodes.get('Genangan')
    return puddle ? makeFloodFootprint(puddle.geometry) : new THREE.CylinderGeometry(0, 0, 0, 3)
  }, [nodes])
  const floodMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: clearWater,
    transparent: true,
    opacity: 0.72,
    roughness: 0.32,
    metalness: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  }), [])
  const baseWaterColors = useMemo(() => {
    const node = nodes.get('Air_selokan')
    if (!node) return []
    const materials = Array.isArray(node.material) ? node.material : [node.material]
    return materials.map((material) => material.color?.clone() ?? clearWater.clone())
  }, [nodes])
  const waterColor = useMemo(() => new THREE.Color(), [])
  const volumeRef = useRef(null)

  useFrame(({ clock }, delta) => {
    treeNames.forEach((name, index) => {
      const node = nodes.get(name)
      if (node) node.visible = index < trees
    })
    trashNames.forEach((name, index) => {
      const node = nodes.get(name)
      if (node) node.visible = index < trash
    })

    const floodAmount = risk / 100
    const puddle = nodes.get('Genangan')
    if (puddle) puddle.visible = false

    const volume = volumeRef.current
    const puddleBase = baseTransforms.get('Genangan')
    const waterDepth = 0.06 + floodAmount * 1.35
    const waterSurfaceY = puddleBase ? puddleBase.position.y - 0.015 + waterDepth : 0
    if (volume && puddleBase) {
      volume.visible = risk > 0
      volume.position.set(puddleBase.position.x, puddleBase.position.y - 0.015, puddleBase.position.z)
      volume.scale.set(1, 1, waterDepth)
    }

    trashNames.forEach((name, index) => {
      const node = nodes.get(name)
      const base = baseTransforms.get(name)
      if (!node || !base || !node.visible) return
      const floating = risk > 0 ? Math.max(base.position.y, waterSurfaceY + 0.035) : base.position.y
      const bob = risk > 0 ? Math.sin(clock.elapsedTime * 2.1 + index * 0.8) * 0.025 : 0
      node.position.y = THREE.MathUtils.damp(node.position.y, floating + bob, 3.2, delta)
    })

    const channelWater = nodes.get('Air_selokan')
    const waterBase = baseTransforms.get('Air_selokan')
    if (channelWater && waterBase) {
      const waterLevel = 0.45 + rain / 10 * 1.25 + trash / 10 * 0.25
      channelWater.position.y = waterBase.position.y + floodAmount * 0.3
      channelWater.scale.set(waterBase.scale.x, waterBase.scale.y * waterLevel, waterBase.scale.z)
    }

    const muddyAmount = THREE.MathUtils.smoothstep(risk, 30, 68)
    waterColor.copy(clearWater).lerp(muddyWater, muddyAmount)
    if (volumeRef.current) volumeRef.current.material.color.copy(waterColor)
    if (channelWater) {
      const materials = Array.isArray(channelWater.material) ? channelWater.material : [channelWater.material]
      materials.forEach((material, index) => {
        if (!material.color || !baseWaterColors[index]) return
        material.color.copy(baseWaterColors[index]).lerp(muddyWater, muddyAmount)
      })
    }

    const rainCloud = nodes.get('Hujan')
    const rainBase = baseTransforms.get('Hujan')
    if (rainCloud && rainBase) {
      rainCloud.visible = rain > 0
      const fallDistance = 3.25
      const fallSpeed = 0.35 + rain * 0.22
      const fallProgress = (clock.elapsedTime * fallSpeed) % fallDistance
      const rainSpread = 0.65 + rain / 10 * 0.6
      rainCloud.position.set(rainBase.position.x, rainBase.position.y - fallProgress, rainBase.position.z)
      rainCloud.scale.set(rainBase.scale.x * rainSpread, rainBase.scale.y, rainBase.scale.z * rainSpread)
    }
  })

  return (
    <group>
      <primitive object={model} dispose={null} />
      <mesh ref={volumeRef} geometry={floodGeometry} material={floodMaterial} rotation={[-Math.PI / 2, 0, 0]} />
    </group>
  )
}

export default function FloodScene(props) {
  return (
    <Stage3D label="Model 3D simulasi cegah banjir" position={[0, 6.6, 13]} target={[0, 1.25, 0]} fov={37}
      aspect={1.15} shadow={6} sunIntensity={2.1} skyIntensity={0.58}>
      <FloodModel {...props} />
    </Stage3D>
  )
}

