import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Stage3D, { asset } from './Stage3D.jsx'

const MODEL = 'komposter.glb'

function ComposterModel({ wetBuckets, dryLeaves, humidity, stirringPerWeek }) {
  const { scene } = useGLTF(asset(MODEL))
  const model = useMemo(() => scene.clone(true), [scene])
  const nodes = useMemo(() => {
    const found = new Map()
    model.traverse((node) => found.set(node.name, node))
    return found
  }, [model])
  const baseScales = useMemo(() => {
    const found = new Map()
    ;['Kompos', 'Daun_kering', 'Sampah_basah'].forEach((name) => {
      const node = nodes.get(name)
      if (node) found.set(name, node.scale.clone())
    })
    return found
  }, [nodes])
  const stirrerDefault = useMemo(() => {
    const node = nodes.get('Pengaduk')
    if (!node) return null
    return { position: node.position.clone(), scale: node.scale.clone(), rotation: node.rotation.clone() }
  }, [nodes])
  const wetShare = THREE.MathUtils.clamp(wetBuckets / 10, 0, 1)
  const dryShare = THREE.MathUtils.clamp(dryLeaves / 10, 0, 1)
  const humidityShare = THREE.MathUtils.clamp(humidity / 100, 0, 1)
  const fill = ((wetShare + dryShare) / 2) * (0.75 + humidityShare * 0.25)

  useFrame(({ clock }) => {
    ;[['Daun_kering', dryShare], ['Sampah_basah', wetShare], ['Kompos', fill]].forEach(([name, amount]) => {
      const node = nodes.get(name)
      const base = baseScales.get(name)
      if (!node || !base) return
      node.visible = amount > 0.01
      node.scale.set(base.x, base.y * Math.max(0.04, amount), base.z)
    })

    const stirrer = nodes.get('Pengaduk')
    if (stirrer && stirrerDefault) {
      const amount = THREE.MathUtils.clamp(stirringPerWeek / 7, 0, 1)
      if (amount > 0) {
        stirrer.position.set(-0.37, 1.03, -0.24)
        stirrer.scale.set(stirrerDefault.scale.x, stirrerDefault.scale.y * 0.7, stirrerDefault.scale.z)
        stirrer.rotation.copy(stirrerDefault.rotation)
        stirrer.rotation.y -= (clock.elapsedTime * (0.65 + amount * 1.1)) % (Math.PI * 2)
      } else {
        stirrer.position.copy(stirrerDefault.position)
        stirrer.scale.copy(stirrerDefault.scale)
        stirrer.rotation.copy(stirrerDefault.rotation)
      }
    }
  })

  return <primitive object={model} dispose={null} />
}

export default function ComposterScene(props) {
  return (
    <Stage3D label="Model 3D komposter" position={[0, 5.2, 11.5]} target={[0, 0.85, 0]} fov={38}
      aspect={1.05} shadow={6} sunIntensity={2.05} skyIntensity={0.62}>
      <ComposterModel {...props} />
    </Stage3D>
  )
}
