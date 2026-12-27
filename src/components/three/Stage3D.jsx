import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

export const asset = (file) => import.meta.env.BASE_URL + file

function Environment() {
  const { gl, scene } = useThree()
  useLayoutEffect(() => {
    const room = new THREE.Scene()
    const add = (geometry, rgb, side = THREE.FrontSide) => {
      const material = new THREE.MeshBasicMaterial({ side })
      material.color.setRGB(...rgb)
      const mesh = new THREE.Mesh(geometry, material)
      room.add(mesh)
      return mesh
    }
    add(new THREE.SphereGeometry(20, 24, 12), [0.624, 0.737, 0.769], THREE.BackSide)
    const floor = add(new THREE.CircleGeometry(20, 24), [0.275, 0.376, 0.29])
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -4
    for (const [x, y, z, size] of [[-8, 10, 6, 7], [9, 8, -4, 5], [2, 13, -8, 6]]) {
      const lamp = add(new THREE.PlaneGeometry(size, size), [5, 5, 5], THREE.DoubleSide)
      lamp.position.set(x, y, z)
      lamp.lookAt(0, 0, 0)
    }
    const generator = new THREE.PMREMGenerator(gl)
    const target = generator.fromScene(room, 0.035)
    scene.environment = target.texture
    generator.dispose()
    room.traverse((node) => { node.geometry?.dispose(); node.material?.dispose() })
    return () => { scene.environment = null; target.dispose() }
  }, [gl, scene])
  return null
}

function CameraRig({ position, target, aspect }) {
  const { camera, size } = useThree()
  useLayoutEffect(() => {
    const zoom = Math.max(1, aspect / (size.width / size.height))
    const center = new THREE.Vector3(...target)
    camera.position.set(...position).sub(center).multiplyScalar(zoom).add(center)
    camera.lookAt(center)
  }, [camera, size, position, target, aspect])
  return null
}

function Turntable({ drag, rotate, float, maxYaw = Infinity, children }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (float) ref.current.position.y = Math.sin(t * 0.55) * 0.07
    if (!rotate) return
    drag.current.yaw = THREE.MathUtils.clamp(drag.current.yaw, -maxYaw, maxYaw)
    ref.current.rotation.y = drag.current.yaw + Math.sin(t * 0.22) * 0.12
  })
  return <group ref={ref}>{children}</group>
}

export function Model({ file, ...props }) {
  const { scene, animations } = useGLTF(asset(file))
  const { actions } = useAnimations(animations, scene)
  useLayoutEffect(() => {
    scene.traverse((node) => {
      if (!node.isMesh) return
      const solid = !node.material.transparent && !node.material.isMeshBasicMaterial
      node.castShadow = solid
      node.receiveShadow = solid
    })
  }, [scene])
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!still) Object.values(actions).forEach((action) => action.play())
  }, [actions])
  return <primitive object={scene} {...props} />
}

export default function Stage3D({
  label, position, target, fov, aspect, shadow, maxYaw, float, rotate = true,
  sunPosition = [6, 10, 7], sunIntensity = 1.95, skyIntensity = 0.4, children,
}) {
  const box = useRef()
  const drag = useRef({ yaw: 0, x: null })
  const [mounted, setMounted] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting)
      if (entry.isIntersecting) setMounted(true)
    }, { rootMargin: '300px 0px' })
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [])

  const stop = () => { drag.current.x = null }

  return (
    <div ref={box} role="img" aria-label={label}
      style={{ position: 'absolute', inset: 0, touchAction: 'pan-y', cursor: rotate ? 'grab' : 'default' }}
      onPointerDown={(e) => { drag.current.x = e.clientX }}
      onPointerMove={(e) => {
        if (drag.current.x === null) return
        drag.current.yaw += (e.clientX - drag.current.x) * 0.007
        drag.current.x = e.clientX
      }}
      onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}>
      {mounted && (
        <Canvas shadows="percentage" dpr={[1, 2]} frameloop={visible ? 'always' : 'never'}
          camera={{ position, fov }} gl={{ alpha: true, toneMappingExposure: 0.8 }}>
          <CameraRig position={position} target={target} aspect={aspect} />
          <Environment />
          {/* dikali PI agar setara dengan skala cahaya three.js lama di referensi */}
          <hemisphereLight args={['#e3f4ff', '#6f8a5c', skyIntensity * Math.PI]} />
          <directionalLight color={[1, 0.9, 0.72]} position={sunPosition} intensity={sunIntensity * Math.PI}
            castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.025}>
            <orthographicCamera attach="shadow-camera" args={[-shadow, shadow, shadow, -shadow, 0.5, 50]} />
          </directionalLight>
          <Suspense fallback={null}>
            <Turntable drag={drag} rotate={rotate} float={float} maxYaw={maxYaw}>{children}</Turntable>
          </Suspense>
        </Canvas>
      )}
    </div>
  )
}
