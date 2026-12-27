import Stage3D, { Model } from './Stage3D.jsx'

const files = {
  surya: '02-energi-surya.glb',
  angin: '03-energi-angin.glb',
  hidro: '04-energi-hidro.glb',
  biomassa: '05-energi-biomassa.glb',
  geotermal: '06-energi-geotermal.glb',
}
const maxYaw = { hidro: 0.95, geotermal: 1.2 }

export default function EnergiScene({ source }) {
  return (
    <Stage3D label={`Model 3D energi ${source}`} position={[0, 4.2, 15.5]} target={[0, 0, 0]}
      fov={32} aspect={1.22} shadow={6} maxYaw={maxYaw[source]}>
      <Model key={source} file={files[source]} />
    </Stage3D>
  )
}
