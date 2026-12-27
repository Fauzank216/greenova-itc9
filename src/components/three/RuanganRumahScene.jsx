import Stage3D, { Model } from './Stage3D.jsx'

export default function RuanganRumahScene() {
  return (
    <Stage3D label="Ruangan rumah 3D" position={[3.4, 4.6, 10.6]} target={[-0.3, 1.25, -0.3]} fov={31} aspect={1.34} shadow={5} sunIntensity={1.2} maxYaw={0.6}>
      <Model file="08-ruangan-rumah.glb" />
    </Stage3D>
  )
}
