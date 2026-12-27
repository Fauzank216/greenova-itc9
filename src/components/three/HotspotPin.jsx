import { Html } from '@react-three/drei'

export default function StagePin({ position, title, open, onClick }) {
  return (
    <Html position={position} zIndexRange={[5, 0]}>
      <button type="button" className={open ? 'stage-pin is-open' : 'stage-pin'} aria-label={title}
        onPointerDown={(e) => e.stopPropagation()} onClick={onClick} />
    </Html>
  )
}
