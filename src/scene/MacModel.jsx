// Stylized 1984-Macintosh unit built from primitives.
// Rounded-box silhouettes + drei <Edges> hairlines give the
// wireframe-monolith look; rig.matMode cross-fades wire/solid/glass.
// All per-frame mutation goes through refs — render stays pure.

import { useEffect, useMemo, useRef, useLayoutEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Edges, RoundedBox } from '@react-three/drei'
import { rig } from './scrollRig'

const EDGE = '#e8e8e8'
const { lerp, clamp } = THREE.MathUtils

// material-mode keyframes — matMode lerps 0 -> 1 -> 2
const K_WIRE  = { op: 0.035, met: 0.02, rgh: 0.82, edge: 1, trans: 0 }    // ghost body, full wireframe
const K_SOLID = { op: 1.0,   met: 0.34, rgh: 0.3,  edge: 0.72, trans: 0 } // black monolith shaped by specular strip reflections
const K_GLASS = { op: 0.38,  met: 0.52, rgh: 0.12, edge: 0.9, trans: 0 } // low-alpha glass phase; transmission disabled for stability

const KEY_ROWS = 4
const KEY_COLS = 9

// box part with shared material ref + hairline edges
function Part({ size, pos, rot = [0, 0, 0], dark, accent, addMat, addEdge, addAccent }) {
  const radius = Math.min(0.035, Math.min(...size) * 0.22)
  return (
    <RoundedBox args={size} radius={radius} smoothness={5} position={pos} rotation={rot}>
      <meshPhysicalMaterial
        ref={(m) => { addMat(m); if (accent) addAccent(m) }}
        color={accent ? '#d71921' : dark ? '#030303' : '#17191b'}
        metalness={0.05}
        roughness={0.82}
        clearcoat={0.72}
        clearcoatRoughness={0.24}
        transmission={0}
        thickness={0.18}
        ior={1.45}
        transparent
        opacity={K_WIRE.op}
      />
      <Edges threshold={12} color={EDGE} lineWidth={1.35} transparent depthTest={false} ref={addEdge} />
    </RoundedBox>
  )
}

function FlushDetail({ size, pos, rot = [0, 0, 0], addMat }) {
  return (
    <RoundedBox args={size} radius={0.006} smoothness={3} position={pos} rotation={rot}>
      <meshPhysicalMaterial
        ref={addMat}
        color="#010101"
        metalness={0.08}
        roughness={0.58}
        clearcoat={0.35}
        clearcoatRoughness={0.3}
        transparent
        opacity={K_WIRE.op}
      />
    </RoundedBox>
  )
}

function createTerminalResolution() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 384
  const ctx = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  let last = ''

  return {
    texture,
    draw(text, blink) {
      const key = `${text}|${blink}`
      if (key === last) return
      last = key
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      ctx.font = '500 25px monospace'
      ctx.fillStyle = 'rgba(235,235,235,0.72)'
      ctx.fillText('DIWAN.OS', 64, 126)
      ctx.fillStyle = '#f4f4f4'
      ctx.fillText('> ' + text, 64, 216)
      if (blink) ctx.fillRect(70 + ctx.measureText('> ' + text).width, 199, 17, 34)
      ctx.fillStyle = 'rgba(235,235,235,0.58)'
      ctx.fillText('TYPE GO + ENTER', 64, 288)
      texture.needsUpdate = true
    },
    dispose() { texture.dispose() },
  }
}

function TerminalResolutionLayer() {
  const mat = useRef(null)
  const data = useMemo(() => createTerminalResolution(), [])

  useEffect(() => () => data.dispose(), [data])

  useFrame((state) => {
    const blink = Math.floor(state.clock.elapsedTime * 2.4) % 2 === 0
    data.draw(rig.terminal, blink)
    if (mat.current) {
      const fade = 1 - THREE.MathUtils.smoothstep(rig.intro, 0.16, 0.88)
      mat.current.opacity = fade * 0.92
    }
  })

  return (
    <mesh position={[0, 0.59, 0.785]}>
      <planeGeometry args={[1.24, 0.95]} />
      <meshBasicMaterial
        ref={mat}
        map={data.texture}
        transparent
        opacity={0}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  )
}

function Cable({ addMat }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.48, -0.48, 0.66),
      new THREE.Vector3(0.68, -0.7, 0.98),
      new THREE.Vector3(0.56, -0.94, 1.38),
      new THREE.Vector3(0.46, -1.0, 1.58),
    ])
    return new THREE.TubeGeometry(curve, 32, 0.009, 6, false)
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial ref={addMat} color="#050505" roughness={0.46} metalness={0.12} transparent opacity={K_WIRE.op} />
    </mesh>
  )
}

function push(list, item) {
  if (item && list.current.indexOf(item) === -1) list.current.push(item)
}

export default function MacModel({ tex }) {
  const group = useRef(null)
  const keysRef = useRef(null)
  const mats = useRef([])     // all body/dark MeshStandardMaterials
  const accentMats = useRef([]) // accent-colored materials (power LED, esc key)
  const edgeMats = useRef([]) // every Edges' LineMaterial
  const screenMat = useRef(null)
  const glowMat = useRef(null)
  // damped material state — no allocation in the loop
  const cur = useRef({ op: K_WIRE.op, met: K_WIRE.met, rgh: K_WIRE.rgh, edge: 1, glow: 1, trans: 0 })
  const accentCol = useRef(new THREE.Color(rig.accent))
  const accentTarget = useRef(new THREE.Color(rig.accent))
  const lastAccent = useRef(rig.accent)

  const addMat = (m) => push(mats, m)
  const addAccent = (m) => push(accentMats, m)
  const addEdge = (l) => push(edgeMats, l && l.material)

  // instanced key grid — written once, never touched again
  useLayoutEffect(() => {
    const inst = keysRef.current
    if (!inst) return
    const m = new THREE.Matrix4()
    let i = 0
    for (let r = 0; r < KEY_ROWS; r++) {
      for (let c = 0; c < KEY_COLS; c++) {
        const isSpaceRow = r === KEY_ROWS - 1
        const w = isSpaceRow && c === 4 ? 0.62 : 0.13
        const skip = isSpaceRow && (c === 5 || c === 6 || c === 7) // spacebar spans
        const escKey = r === 0 && c === 0 // red key renders separately
        if (skip || escKey) continue
        m.makeTranslation(
          -0.62 + c * 0.155 + (isSpaceRow ? 0.24 : 0),
          0,
          -0.21 + r * 0.14
        )
        if (isSpaceRow && c === 4) m.scale(new THREE.Vector3(w / 0.13, 1, 1))
        inst.setMatrixAt(i++, m)
      }
    }
    inst.count = i
    inst.instanceMatrix.needsUpdate = true
  }, [])

  useEffect(() => () => {
    mats.current.length = 0
    edgeMats.current.length = 0
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime

    // --- material mode crossfade (piecewise lerp over keyframes) ---
    const m = clamp(rig.matMode, 0, 2)
    const hi = m > 1
    const A = hi ? K_SOLID : K_WIRE
    const B = hi ? K_GLASS : K_SOLID
    const f = hi ? m - 1 : m

    const c = cur.current
    const k = 0.14 // per-frame damp toward targets
    c.op   += (lerp(A.op,   B.op,   f) - c.op) * k
    c.met  += (lerp(A.met,  B.met,  f) - c.met) * k
    c.rgh  += (lerp(A.rgh,  B.rgh,  f) - c.rgh) * k
    c.edge += (lerp(A.edge, B.edge, f) - c.edge) * k
    c.trans += (lerp(A.trans, B.trans, f) - c.trans) * k
    c.glow += (rig.glow - c.glow) * k

    const ms = mats.current
    for (let i = 0; i < ms.length; i++) {
      ms[i].opacity = c.op
      ms[i].metalness = c.met
      ms[i].roughness = c.rgh
      if ('transmission' in ms[i]) {
        ms[i].transmission = c.trans
        ms[i].thickness = 0.12 + c.trans * 0.34
      }
    }
    const em = edgeMats.current
    for (let i = 0; i < em.length; i++) em[i].opacity = c.edge

    // --- accent crossfade — damped hue lerp on accent parts ---
    if (rig.accent !== lastAccent.current) {
      accentTarget.current.set(rig.accent)
      lastAccent.current = rig.accent
    }
    accentCol.current.lerp(accentTarget.current, k)
    const am = accentMats.current
    for (let i = 0; i < am.length; i++) am[i].color.copy(accentCol.current)

    // --- screen phosphor intensity ---
    const inten = 1.1 * c.glow
    if (screenMat.current) screenMat.current.color.setScalar(inten)
    if (glowMat.current) glowMat.current.opacity = 0.07 * c.glow

    // --- idle float ---
    const grp = group.current
    if (grp) {
      grp.position.y = Math.sin(t * 0.8) * 0.04
      grp.rotation.x = Math.sin(t * 0.5) * 0.015
    }
  })

  return (
    <group ref={group} position={[0, 0.18, 0]}>
      {/* ===== the machine ===== */}
      {/* main body — taller than wide, classic Mac silhouette */}
      <Part size={[1.62, 1.84, 1.45]} pos={[0, 0.24, 0]} addMat={addMat} addEdge={addEdge} />
      {/* 7° rearward-sloping integrated top shell */}
      <RoundedBox args={[1.58, 0.2, 1.4]} radius={0.035} smoothness={5} position={[0, 1.16, -0.01]} rotation={[-0.12, 0, 0]}>
        <meshPhysicalMaterial ref={addMat} color="#17191b" metalness={0.05} roughness={0.82} clearcoat={0.72} clearcoatRoughness={0.24} transmission={0} thickness={0.18} ior={1.45} transparent opacity={K_WIRE.op} />
        <Edges threshold={12} color={EDGE} lineWidth={1.35} transparent depthTest={false} ref={addEdge} />
      </RoundedBox>
      {/* foot */}
      <Part size={[1.78, 0.13, 1.62]} pos={[0, -0.74, 0]} addMat={addMat} addEdge={addEdge} />

      {/* bezel — 4 chunky rails around the recessed screen */}
      <Part size={[1.46, 0.13, 0.14]} pos={[0, 1.12, 0.72]} addMat={addMat} addEdge={addEdge} />
      <Part size={[1.46, 0.13, 0.14]} pos={[0, 0.06, 0.72]} addMat={addMat} addEdge={addEdge} />
      <Part size={[0.13, 0.94, 0.14]} pos={[-0.665, 0.59, 0.72]} addMat={addMat} addEdge={addEdge} />
      <Part size={[0.13, 0.94, 0.14]} pos={[0.665, 0.59, 0.72]} addMat={addMat} addEdge={addEdge} />

      {/* glow halo behind the screen */}
      <mesh position={[0, 0.59, 0.72]}>
        <planeGeometry args={[1.4, 1.0]} />
        <meshBasicMaterial
          ref={glowMat}
          color="#e8e8e8"
          transparent
          opacity={0.05}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* CRT screen — dot-matrix texture */}
      <mesh position={[0, 0.59, 0.76]}>
        <planeGeometry args={[1.24, 0.95]} />
        <meshBasicMaterial ref={screenMat} map={tex.texture} toneMapped={false} />
      </mesh>

      {/* temporary high-resolution terminal layer; dissolves as the camera zooms out */}
      <TerminalResolutionLayer />

      {/* floppy slot — lower right of the face */}
      <Part size={[0.5, 0.045, 0.05]} pos={[0.3, -0.28, 0.74]} dark addMat={addMat} addEdge={addEdge} />
      {/* power button — lower left, the unit's accent LED */}
      <Part size={[0.14, 0.14, 0.06]} pos={[-0.55, -0.34, 0.74]} accent addMat={addMat} addAccent={addAccent} addEdge={addEdge} />

      {/* three vents on top */}
      {[-0.48, -0.24, 0, 0.24, 0.48].map((x) => (
        <FlushDetail key={x} size={[0.075, 0.012, 0.24]} pos={[x, 1.289, 0.18]} rot={[-0.12, 0, 0]} addMat={addMat} />
      ))}
      {/* recessed carry handle + finer top vent slits */}
      <FlushDetail size={[0.62, 0.014, 0.15]} pos={[0, 1.216, -0.42]} rot={[-0.12, 0, 0]} addMat={addMat} />

      {/* inner CRT gasket — creates the deep recessed-glass read */}
      <Part size={[1.28, 0.035, 0.035]} pos={[0, 1.085, 0.775]} dark addMat={addMat} addEdge={addEdge} />
      <Part size={[1.28, 0.035, 0.035]} pos={[0, 0.095, 0.775]} dark addMat={addMat} addEdge={addEdge} />
      <Part size={[0.035, 0.96, 0.035]} pos={[-0.622, 0.59, 0.775]} dark addMat={addMat} addEdge={addEdge} />
      <Part size={[0.035, 0.96, 0.035]} pos={[0.622, 0.59, 0.775]} dark addMat={addMat} addEdge={addEdge} />

      {/* keyboard cable disappearing into the lower case */}
      <Cable addMat={addMat} />

      {/* ===== keyboard — flat slab + instanced keys, in front ===== */}
      <group position={[0, -1.02, 1.85]} rotation={[-0.06, 0, 0]}>
        <Part size={[1.7, 0.11, 0.66]} pos={[0, 0, 0]} addMat={addMat} addEdge={addEdge} />
        <instancedMesh
          ref={keysRef}
          args={[undefined, undefined, KEY_ROWS * KEY_COLS]}
          position={[0, 0.075, 0]}
        >
          <boxGeometry args={[0.13, 0.05, 0.11]} />
          <meshPhysicalMaterial ref={addMat} color="#080808" transparent opacity={K_WIRE.op} transmission={0} thickness={0.06} />
        </instancedMesh>
        {/* the accent key — top-left corner */}
        <mesh position={[-0.62, 0.075, -0.21]}>
          <boxGeometry args={[0.13, 0.05, 0.11]} />
          <meshPhysicalMaterial ref={(m) => { addMat(m); addAccent(m) }} color="#d71921" transparent opacity={K_WIRE.op} transmission={0} thickness={0.06} />
        </mesh>
      </group>

      {/* ===== mouse — right of the keyboard ===== */}
      <group position={[1.35, -1.0, 1.7]} rotation={[0, -0.3, 0]}>
        <Part size={[0.34, 0.12, 0.5]} pos={[0, 0, 0]} addMat={addMat} addEdge={addEdge} />
        {/* button split line */}
        <Part size={[0.02, 0.02, 0.2]} pos={[0, 0.065, -0.12]} dark addMat={addMat} addEdge={addEdge} />
      </group>
    </group>
  )
}
