// Fixed full-viewport WebGL layer — the instrument itself.
// Lazy-loaded by LazyScene; all scroll motion is still driven by mutable rig.

import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import MacModel from './MacModel'
import { createScreenTexture } from './screenTexture'
import { rig } from './scrollRig'

function rand(i) {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

const finePointer = () =>
  typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches

function MagneticField({ count = 900 }) {
  const ref = useRef(null)
  const mat = useRef(null)

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    const size = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      const a = rand(i * 4) * Math.PI * 2
      const r = 2.0 + rand(i * 4 + 1) * 5.4
      const y = (rand(i * 4 + 2) - 0.48) * 4.8
      pos[i * 3] = Math.cos(a) * r
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = Math.sin(a) * r * 0.72 - 0.5
      seed[i * 4] = rand(i * 7 + 3)
      seed[i * 4 + 1] = rand(i * 7 + 4)
      seed[i * 4 + 2] = rand(i * 7 + 5)
      seed[i * 4 + 3] = rand(i * 7 + 6)
      size[i] = 2.2 + rand(i * 9 + 1) * 4.2
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1))
    return g
  }, [count])

  const shader = useMemo(() => ({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.7 },
      uScroll: { value: 0 },
      uAccent: { value: new THREE.Color(rig.accent) },
    },
    vertexShader: `
      attribute vec4 aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uScroll;
      varying float vAlpha;
      varying float vAccent;
      void main() {
        vec3 p = position;
        float t = uTime * (0.16 + aSeed.y * 0.1) + aSeed.x * 6.28318;
        float tighten = 1.0 - uScroll * 0.16;
        p.xy *= tighten;
        p.x += sin(p.y * 1.8 + t) * (0.18 + aSeed.z * 0.18) * uIntensity;
        p.y += sin(p.z * 1.4 + t * 1.31) * 0.13 * uIntensity;
        p.z += cos(p.x * 1.3 + t * 0.83) * (0.2 + aSeed.w * 0.16) * uIntensity;
        float ca = cos(uTime * 0.018 + uScroll * 0.9);
        float sa = sin(uTime * 0.018 + uScroll * 0.9);
        p.xz = mat2(ca, -sa, sa, ca) * p.xz;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * (7.0 / max(2.4, -mv.z));
        vAlpha = smoothstep(8.5, 2.4, length(p.xz)) * (0.2 + aSeed.z * 0.22);
        vAccent = step(0.92, aSeed.w);
      }
    `,
    fragmentShader: `
      uniform vec3 uAccent;
      varying float vAlpha;
      varying float vAccent;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float d = length(uv);
        float a = smoothstep(0.5, 0.12, d) * vAlpha;
        vec3 col = mix(vec3(0.72), uAccent, vAccent * 0.55);
        gl_FragColor = vec4(col, a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [])

  useEffect(() => () => { geo.dispose(); mat.current?.dispose() }, [geo])

  useFrame((state) => {
    if (!mat.current) return
    mat.current.uniforms.uTime.value = state.clock.elapsedTime
    mat.current.uniforms.uScroll.value = rig.progress
    mat.current.uniforms.uIntensity.value = 0.65 + rig.progress * 0.55
    mat.current.uniforms.uAccent.value.lerp(new THREE.Color(rig.accent), 0.08)
  })

  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} args={[shader]} />
    </points>
  )
}

function DotFloor() {
  const mat = useRef(null)
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const N = 31
    const gap = 0.52
    const pos = new Float32Array(N * N * 3)
    let i = 0
    for (let x = 0; x < N; x++) {
      for (let z = 0; z < N; z++) {
        pos[i * 3] = (x - (N - 1) / 2) * gap
        pos[i * 3 + 1] = -1.3
        pos[i * 3 + 2] = (z - (N - 1) / 2) * gap + 0.8
        i++
      }
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [])

  const shader = useMemo(() => ({
    uniforms: { uTime: { value: 0 }, uAccent: { value: new THREE.Color(rig.accent) } },
    vertexShader: `
      uniform float uTime;
      varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = 1.7 * (7.0 / max(2.2, -mv.z));
        float dist = length(position.xz);
        float pulse = sin(dist * 2.2 - uTime * 1.2) * 0.5 + 0.5;
        vAlpha = smoothstep(10.0, 2.0, dist) * (0.18 + pulse * 0.12);
      }
    `,
    fragmentShader: `
      varying float vAlpha;
      void main() {
        vec2 uv = gl_PointCoord - 0.5;
        float a = smoothstep(0.5, 0.22, length(uv)) * vAlpha;
        gl_FragColor = vec4(vec3(0.58), a);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [])

  useEffect(() => () => { geo.dispose(); mat.current?.dispose() }, [geo])
  useFrame((state) => { if (mat.current) mat.current.uniforms.uTime.value = state.clock.elapsedTime })
  return <points geometry={geo}><shaderMaterial ref={mat} args={[shader]} /></points>
}

function RigUpdater({ modelRef, screen }) {
  const lastScreen = useRef('')
  const lastAccent = useRef('')
  const canPointer = useRef(finePointer())

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const cam = state.camera
    const zoom = cam.aspect < 1 ? 1 + (1 - cam.aspect) * 0.85 : 1
    const px = canPointer.current ? state.pointer.x * 0.12 : 0
    const py = canPointer.current ? state.pointer.y * 0.06 : 0

    cam.position.x += (rig.px + px - cam.position.x) * 0.12
    cam.position.y += (rig.py + py - cam.position.y) * 0.12
    cam.position.z += (rig.pz * zoom - cam.position.z) * 0.12
    cam.lookAt(rig.tx + px * 0.4, rig.ty + py * 0.25, rig.tz)

    if (modelRef.current) {
      modelRef.current.rotation.y = rig.rotY + Math.sin(t * 0.3) * 0.018
    }

    if (rig.screen !== lastScreen.current) {
      lastScreen.current = rig.screen
      screen.setMode(rig.screen)
    }
    if (rig.accent !== lastAccent.current) {
      lastAccent.current = rig.accent
      screen.setAccent(rig.accent)
    }
    screen.update(t)
  })

  return null
}

function qualityPreset(q) {
  if (q === 0) return { dpr: 1, particles: 260, post: false }
  if (q === 1) return { dpr: 1.1, particles: 460, post: false }
  return { dpr: 1.25, particles: 620, post: false }
}

export default function DeviceScene() {
  const screen = useMemo(() => createScreenTexture(), [])
  const modelRef = useRef(null)
  const mobile = typeof window !== 'undefined' && window.innerWidth < 760
  const [quality, setQuality] = useState(mobile ? 1 : 2)
  const preset = qualityPreset(quality)

  useEffect(() => () => screen.dispose(), [screen])

  return (
    <div
      className="scene-fixed"
      style={{ position: 'fixed', inset: 0, zIndex: 0, background: '#000', pointerEvents: 'none' }}
    >
      <Canvas
        dpr={[1, preset.dpr]}
        camera={{ fov: 45, position: [0, 0.35, 6.25] }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onCreated={(state) => { window.__unit = { ...(window.__unit || {}), r3f: state } }}
      >
        <PerformanceMonitor
          bounds={(refreshrate) => (refreshrate > 90 ? [50, 80] : [28, 58])}
          onDecline={() => setQuality((q) => Math.max(0, q - 1))}
        />
        <color attach="background" args={['#000000']} />
        <fog attach="fog" args={['#000000', 13, 32]} />

        {/* crafted monochrome studio rig: soft key, narrow rim, CRT fill */}
        <hemisphereLight args={['#4a4a4a', '#020202', 0.58]} />
        <ambientLight intensity={0.24} />
        <directionalLight position={[3.5, 5.5, 4.5]} intensity={2.35} color="#f5f5f5" />
        <spotLight position={[-4.5, 3.2, -3.8]} angle={0.48} penumbra={0.9} intensity={4.8} color="#d8d8d8" />
        <directionalLight position={[-3.8, 1.4, 3.2]} intensity={0.72} color="#c8c8c8" />
        <directionalLight position={[4.2, 0.8, -2.6]} intensity={1.05} color="#ffffff" />
        <pointLight position={[0, 0.7, 2.2]} intensity={1.35} color="#ffffff" distance={5} />
        <pointLight position={[-1.8, -0.35, 2.8]} intensity={0.75} color="#e8e8e8" distance={4.5} />

        <MagneticField count={preset.particles} />
        <DotFloor />
        <group ref={modelRef} scale={1.1}>
          <MacModel tex={screen} quality={quality} />
        </group>
        <RigUpdater modelRef={modelRef} screen={screen} />

      </Canvas>
      <div className="scene-grade" aria-hidden="true" />
      <style>{`
        .scene-grade { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(circle at 50% 46%, transparent 34%, rgba(0,0,0,.42) 100%); mix-blend-mode: normal; }
        .scene-grade::after { content: ''; position: absolute; inset: 0; opacity: .008; background-image: repeating-radial-gradient(circle at 17% 31%, #fff 0, #fff .6px, transparent .8px, transparent 2px); background-size: 97px 89px; }
      `}</style>
    </div>
  )
}
