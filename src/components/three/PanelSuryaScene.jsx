import Stage3D, { Model } from './Stage3D.jsx'

export default function PanelSuryaScene() {
  return (
    <Stage3D label="Rumah dengan panel surya 3D" position={[2.6, 6.1, 11.3]} target={[0, 0.75, 0]} fov={32} aspect={1.12} shadow={5.5}>
      <Model file="09-rumah-panel-surya.glb" />
    </Stage3D>
  )
}
