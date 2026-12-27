import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import Stage3D, { Model } from './Stage3D.jsx'

function Item() {
  const ref = useRef()
  useFrame(({ clock }) => { ref.current.position.y = 3.1 + Math.sin(clock.elapsedTime * 2) * 0.08 })
  return (
    <group ref={ref} position={[0, 3.1, 1.2]} scale={1.2}>
      <Model file="sampah-botol.glb" />
    </group>
  )
}

export default function LingkunganScene() {
  return (
    <Stage3D label="Taman pilah sampah 3D" position={[0, 3.6, 11.6]} target={[0, 1.95, 0]}
      fov={31} aspect={1.32} shadow={7.5} rotate={false}>
      <Model file="07-taman-pilah-sampah.glb" />
      <Item />
    </Stage3D>
  )
}
