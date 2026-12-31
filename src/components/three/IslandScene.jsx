import Stage3D, { Model } from './Stage3D.jsx'
import StagePin from './HotspotPin.jsx'

export default function IslandScene({ pins, active, onPick, hour, weatherCode }) {
  return (
    <Stage3D label="Pulau energi 3D" position={[0, 7.6, 18.6]} target={[0, 0.95, 0]} fov={35}
      aspect={1.02} shadow={7} float hour={hour} focus={active?.position} weatherCode={weatherCode} sunPosition={[-6.4, 7.8, 6.5]} sunIntensity={1.83} skyIntensity={0.34}>
      <Model file="01-pulau-energi.glb" hour={hour} />
      {pins.map((pin) => (
        <StagePin key={pin.title} {...pin} open={active === pin} onClick={() => onPick(active === pin ? null : pin)} />
      ))}
    </Stage3D>
  )
}
