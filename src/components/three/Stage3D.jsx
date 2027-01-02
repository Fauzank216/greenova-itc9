import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { createCloud } from '../../three/models.js'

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

function SkyAsset({ file, scale = 1 }) {
  const { scene } = useGLTF(asset(file))
  const model = useMemo(() => scene.clone(true), [scene])
  useLayoutEffect(() => {
    model.traverse((node) => {
      if (!node.isMesh) return
      node.castShadow = false
      node.receiveShadow = false
    })
  }, [model])
  return <primitive object={model} scale={scale} dispose={null} />
}

function Clouds({ weatherCode, transitionRef }) {
  const refs = useRef([])
  const layout = useMemo(() => [
    { file: 'awan-1.glb', x: -4.2, y: 4.4, z: -5.5, scale: 1.65, speed: 0.16, phase: 0 },
    { file: 'awan-2.glb', x: 0.4, y: 5.15, z: -7, scale: 1.45, speed: 0.11, phase: 2.1 },
    { file: 'awan-3.glb', x: 4.2, y: 4.45, z: -5.8, scale: 1.7, speed: 0.14, phase: 4.2 },
    { file: 'awan-2.glb', x: -6.5, y: 3.6, z: -2.8, scale: 1.05, speed: 0.09, phase: 1.2 },
    { file: 'awan-1.glb', x: 6.6, y: 4.2, z: -2.4, scale: 1.1, speed: 0.13, phase: 3.1 },
    { file: 'awan-3.glb', x: -2.7, y: 6.15, z: -8.2, scale: 1.2, speed: 0.08, phase: 4.7 },
    { file: 'awan-1.glb', x: 3.1, y: 6.05, z: -8.4, scale: 1.15, speed: 0.1, phase: 5.4 },
    { file: 'awan-2.glb', x: 0.2, y: 3.7, z: -3.2, scale: 0.95, speed: 0.12, phase: 2.6 },
  ], [])
  const rainy = (weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82) || (weatherCode >= 95 && weatherCode <= 99)
  const cloudCount = rainy ? 8 : weatherCode >= 3 || weatherCode === 45 || weatherCode === 48 ? 7 : weatherCode === 2 ? 5 : weatherCode === 1 ? 3 : weatherCode === 0 ? 1 : 3
  useFrame(({ clock }) => {
    const reveal = THREE.MathUtils.clamp(transitionRef?.current ?? 1, 0, 1)
    refs.current.forEach((cloud, index) => {
      if (!cloud) return
      const item = layout[index]
      cloud.position.x = item.x + Math.sin(clock.elapsedTime * item.speed + item.phase) * 0.65
      cloud.position.y = item.y + Math.sin(clock.elapsedTime * 0.3 + item.phase) * 0.08 + (1 - reveal) * 1.1
      cloud.scale.setScalar(reveal)
    })
  })
  return <>
    {layout.slice(0, cloudCount).map((item, index) => (
      <group key={`${item.file}-${index}`} ref={(node) => { refs.current[index] = node }} position={[item.x, item.y, item.z]}>
        <SkyAsset file={item.file} scale={item.scale} />
      </group>
    ))}
  </>
}

function EnergyTemplateClouds() {
  const clouds = useMemo(() => [
    { x: -4.6, y: 3.1, z: -4, scale: 0.85 },
    { x: 4.4, y: 3.6, z: -5, scale: 1 },
  ].map((item) => ({ ...item, model: createCloud(1) })), [])

  useFrame(({ clock }) => {
    clouds.forEach((item, index) => {
      item.model.position.set(
        item.x + Math.sin(clock.elapsedTime * 0.1 + index * 2) * 0.7,
        item.y,
        item.z,
      )
      item.model.scale.setScalar(item.scale)
    })
  })

  return clouds.map((item, index) => <primitive key={index} object={item.model} />)
}

function WeatherRain({ weatherCode }) {
  const drops = useMemo(() => {
    const count = weatherCode >= 95 ? 260 : weatherCode >= 65 ? 210 : 150
    const values = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      values[i * 3] = (Math.random() - 0.5) * 15
      values[i * 3 + 1] = Math.random() * 8 + 1.5
      values[i * 3 + 2] = Math.random() * 12 - 6
    }
    const streaks = new Float32Array(count * 6)
    for (let i = 0; i < count; i += 1) {
      const x = values[i * 3]
      const y = values[i * 3 + 1]
      const z = values[i * 3 + 2]
      const offset = i * 6
      streaks.set([x, y, z, x - 0.055, y - 0.34, z], offset)
    }
    return { geometry: new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(streaks, 3)), count }
  }, [weatherCode])
  useEffect(() => () => drops.geometry.dispose(), [drops])
  useFrame((_, delta) => {
    const positions = drops.geometry.attributes.position
    const fallSpeed = weatherCode >= 65 ? 10 : weatherCode >= 63 ? 7 : 5
    for (let i = 0; i < drops.count; i += 1) {
      const top = i * 2
      const bottom = top + 1
      let y = positions.getY(top) - delta * fallSpeed
      if (y < -0.7) {
        y = 9 + Math.random() * 2
        positions.setY(bottom, y - 0.34)
      } else {
        positions.setY(bottom, positions.getY(bottom) - delta * fallSpeed)
      }
      positions.setY(top, y)
    }
    positions.needsUpdate = true
  })
  return <lineSegments geometry={drops.geometry}>
    <lineBasicMaterial color="#d7f3ff" transparent opacity={0.72} depthWrite={false} />
  </lineSegments>
}

function TimeOfDay({ hour, directionalRef, hemisphereRef }) {
  const sunRef = useRef()
  const moonRef = useRef()
  const moonLightRef = useRef()
  const sunColor = useMemo(() => new THREE.Color(), [])
  const { gl } = useThree()
  useFrame(() => {
    if (!Number.isFinite(hour)) return
    const solarAngle = ((hour - 6) / 12) * Math.PI
    const altitude = Math.sin(solarAngle)
    const daylight = THREE.MathUtils.smoothstep(altitude, -0.12, 0.3)
    const twilight = THREE.MathUtils.smoothstep(altitude, -0.25, 0.08) * (1 - THREE.MathUtils.smoothstep(altitude, 0.12, 0.5))
    const night = 1 - daylight
    const x = -Math.cos(solarAngle) * 8
    const y = altitude * 3.4 + 1.8
    directionalRef.current.position.set(x, Math.max(y, 1.5), 5.5)
    sunColor.set('#fff4d8').lerp(new THREE.Color('#ff9a5d'), twilight * 0.85).lerp(new THREE.Color('#91a9ff'), night * 0.7)
    directionalRef.current.color.copy(sunColor)
    directionalRef.current.intensity = 0.08 + daylight * 1.7 + twilight * 0.18
    hemisphereRef.current.intensity = 0.08 + daylight * 0.72
    gl.toneMappingExposure = 0.34 + daylight * 0.46 + twilight * 0.12
    sunRef.current.position.set(x * 0.78, y, -5)
    sunRef.current.visible = altitude > -0.22
    const moonAngle = solarAngle + Math.PI
    const moonAltitude = Math.sin(moonAngle)
    moonRef.current.position.set(-Math.cos(moonAngle) * 6.2, moonAltitude * 3.2 + 1.8, -5.5)
    moonRef.current.visible = moonAltitude > -0.18
    moonLightRef.current.intensity = night * 0.34
  })
  return <>
    <group ref={sunRef}>
      <SkyAsset file="matahari.glb" scale={0.68} />
    </group>
    <group ref={moonRef}>
      <SkyAsset file="bulan.glb" scale={0.58} />
    </group>
    <pointLight ref={moonLightRef} color="#b5c8ff" position={[0, 7, -5]} distance={22} />
  </>
}

function CameraRig({ position, target, aspect, focus, drag, float }) {
  const { camera, size } = useThree()
  const lookTarget = useRef(new THREE.Vector3(...target))
  const initialized = useRef(false)
  const focusDistance = useRef(null)
  const home = useMemo(() => {
    const zoom = Math.max(1, aspect / (size.width / size.height))
    const center = new THREE.Vector3(...target)
    const cameraPosition = new THREE.Vector3(...position).sub(center).multiplyScalar(zoom).add(center)
    return { center, cameraPosition }
  }, [aspect, position, size, target])

  useLayoutEffect(() => {
    if (initialized.current) return
    camera.position.copy(home.cameraPosition)
    lookTarget.current.copy(home.center)
    camera.lookAt(home.center)
    initialized.current = true
  }, [camera, home])

  useEffect(() => {
    if (!focus) {
      focusDistance.current = null
    } else if (focusDistance.current === null) {
      focusDistance.current = Math.min(home.cameraPosition.distanceTo(home.center) * 0.58, 11.5)
    }
  }, [focus, home])

  useFrame(({ clock }, delta) => {
    let desiredTarget = home.center
    let desiredPosition = home.cameraPosition
    if (focus) {
      desiredTarget = new THREE.Vector3(...focus)
      const yaw = drag.current.yaw
      desiredTarget.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
      if (float) desiredTarget.y += Math.sin(clock.elapsedTime * 0.55) * 0.07
      const direction = home.cameraPosition.clone().sub(home.center).normalize()
      desiredPosition = desiredTarget.clone().addScaledVector(direction, focusDistance.current ?? 9)
    }
    const easing = 1 - Math.exp(-delta * 4.2)
    camera.position.lerp(desiredPosition, easing)
    lookTarget.current.lerp(desiredTarget, easing)
    camera.lookAt(lookTarget.current)
  })
  return null
}

function Turntable({ drag, rotate, float, maxYaw = Infinity, hour, children }) {
  const ref = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (float) ref.current.position.y = Math.sin(t * 0.55) * 0.07
    if (!rotate) return
    drag.current.yaw = THREE.MathUtils.clamp(drag.current.yaw, -maxYaw, maxYaw)
    ref.current.rotation.y = drag.current.yaw + Math.sin(t * 0.22) * 0.12
  })
  const solarAltitude = Number.isFinite(hour) ? Math.sin(((hour - 6) / 12) * Math.PI) : -1
  const houseGlow = 1 - THREE.MathUtils.smoothstep(solarAltitude, -0.12, 0.3)
  return <group ref={ref}>
    {Number.isFinite(hour) && <>
      <pointLight color="#ffd18a" position={[2.25, 2.05, -0.75]} intensity={houseGlow * 2.4} distance={4.2} decay={2} />
      <pointLight color="#ffd18a" position={[1.22, 1.05, 1.85]} intensity={houseGlow * 1.6} distance={3.2} decay={2} />
      <pointLight color="#ffd18a" position={[2.3, 1.05, 3]} intensity={houseGlow * 1.6} distance={3.2} decay={2} />
    </>}
    {children}
  </group>
}

export function Model({ file, hour, energyType, energyPower = 0, ...props }) {
  const { scene, animations } = useGLTF(asset(file))
  const windowMaterials = useRef([])
  const lampMaterials = useRef([])
  const { actions } = useAnimations(animations, scene)
  useLayoutEffect(() => {
    const replaced = []
    scene.traverse((node) => {
      if (!node.isMesh) return
      const solid = !node.material.transparent && !node.material.isMeshBasicMaterial
      node.castShadow = solid
      node.receiveShadow = solid
      if (file === '01-pulau-energi.glb' && (/^Window_mesh_(01|09|17|25)$/.test(node.name) || /^Lamp_mesh_(04|08)$/.test(node.name))) {
        const isLampBulb = /^Lamp_mesh_(04|08)$/.test(node.name)
        const original = node.material
        const glowing = original.clone()
        glowing.emissive.set(isLampBulb ? '#ffd18a' : '#ffad48')
        glowing.emissiveIntensity = 0
        node.material = glowing
        replaced.push({ node, original, glowing })
        ;(isLampBulb ? lampMaterials.current : windowMaterials.current).push(glowing)
      }
    })
    return () => {
      replaced.forEach(({ node, original, glowing }) => {
        node.material = original
        glowing.dispose()
      })
      windowMaterials.current = []
      lampMaterials.current = []
    }
  }, [file, scene])
  useFrame(() => {
    if (file !== '01-pulau-energi.glb' || !Number.isFinite(hour)) return
    const altitude = Math.sin(((hour - 6) / 12) * Math.PI)
    const glow = 1 - THREE.MathUtils.smoothstep(altitude, -0.12, 0.3)
    windowMaterials.current.forEach((material) => {
      material.emissiveIntensity = glow * 2.8
      material.color.set('#86b8c4').lerp(new THREE.Color('#ffd18a'), glow * 0.68)
    })
    lampMaterials.current.forEach((material) => {
      material.emissiveIntensity = glow * 4.2
    })
  })
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still) return
    Object.entries(actions).forEach(([name, action]) => {
      if (energyType) {
        const repeats = energyType === 'pltsa'
          ? /rotor_turbin_loop|konveyor_berjalan|pembakaran|tekanan_uap|aliran_gas_tersaring|daya_loop/i.test(name)
          : /ombak_plto|rotor_pltps_loop|arus_listrik_loop|bulan_loop|ikan_\d+_loop|camar_\d+_loop/i.test(name)
        action.setLoop(repeats ? THREE.LoopRepeat : THREE.LoopOnce, repeats ? Infinity : 1)
        action.clampWhenFinished = !repeats
      }
      action.play()
    })
  }, [actions, energyType])
  useFrame(() => {
    if (!energyType) return
    const power = THREE.MathUtils.clamp(energyPower, 0, 1)
    Object.entries(actions).forEach(([name, action]) => {
      const isMainProcess = energyType === 'pltsa'
        ? /rotor_turbin|konveyor|pembakaran|tekanan_uap|aliran_gas_tersaring|daya_loop/i.test(name)
        : /ombak_plto|rotor_pltps|arus_listrik/i.test(name)
      action.timeScale = energyType === 'pltsa'
        ? 0.25 + power * 1.45
        : isMainProcess ? 0.2 + power * 1.1 : 1
      action.paused = energyType === 'pltsa' && isMainProcess && power < 0.01
    })
  })
  return <primitive object={scene} {...props} />
}

export default function Stage3D({
  label, position, target, fov, aspect, shadow, maxYaw, float, rotate = true,
  sunPosition = [6, 10, 7], sunIntensity = 1.95, skyIntensity = 0.4, hour, focus, weatherCode,
  interactive = false, cloudTransitionRef, cloudStyle = 'weather', toneMapping = THREE.ACESFilmicToneMapping,
  toneMappingExposure = 0.8, children,
}) {
  const box = useRef()
  const directionalRef = useRef()
  const hemisphereRef = useRef()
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
    <div ref={box} role={interactive ? 'group' : 'img'} aria-label={label}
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
          camera={{ position, fov }} gl={{ alpha: true, toneMapping, toneMappingExposure }}>
          <CameraRig position={position} target={target} aspect={aspect} focus={focus} drag={drag} float={float} />
          <Environment />
          {/* dikali PI agar setara dengan skala cahaya three.js lama di referensi */}
          <hemisphereLight ref={hemisphereRef} args={['#e3f4ff', '#6f8a5c', skyIntensity * Math.PI]} />
          <directionalLight ref={directionalRef} color={[1, 0.9, 0.72]} position={sunPosition} intensity={sunIntensity * Math.PI}
            castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.025}>
            <orthographicCamera attach="shadow-camera" args={[-shadow, shadow, shadow, -shadow, 0.5, 50]} />
          </directionalLight>
          <Suspense fallback={null}>
            {Number.isFinite(hour) && <TimeOfDay hour={hour} directionalRef={directionalRef} hemisphereRef={hemisphereRef} />}
            {cloudStyle === 'energy-template'
              ? <EnergyTemplateClouds />
              : <Clouds weatherCode={weatherCode} transitionRef={cloudTransitionRef} />}
            {((weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82) || (weatherCode >= 95 && weatherCode <= 99)) && <WeatherRain weatherCode={weatherCode} />}
            <Turntable drag={drag} rotate={focus ? false : rotate} float={float} maxYaw={maxYaw} hour={hour}>{children}</Turntable>
          </Suspense>
        </Canvas>
      )}
    </div>
  )
}
