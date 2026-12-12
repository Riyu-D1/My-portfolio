import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Units: decimetres. Macintosh 128K is about 2.46 W x 3.40 H x 2.76 D.
export const MAC = { W: 2.46, H: 3.4, D: 2.76, BASE: 0.1 }
export const SCREEN = { cx: 0, cy: 2.27, w: 1.74, h: 1.162 }

function roundedRect(w: number, h: number, r: number, cx = 0, cy = 0) {
  const s = new THREE.Shape()
  const x = cx - w / 2, y = cy - h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}

// Evenly sampled loop around a rounded rectangle, so two loops can be bridged.
function loop(w: number, h: number, r: number, n: number, cx: number, cy: number) {
  const pts: THREE.Vector2[] = []
  const straightW = w - 2 * r, straightH = h - 2 * r
  const per = 2 * (straightW + straightH) + 2 * Math.PI * r
  for (let i = 0; i < n; i++) {
    let d = (i / n) * per
    const seg = [straightW, Math.PI * r / 2, straightH, Math.PI * r / 2, straightW, Math.PI * r / 2, straightH, Math.PI * r / 2]
    let k = 0
    while (d > seg[k]) { d -= seg[k]; k++ }
    const hw = w / 2, hh = h / 2
    let x = 0, y = 0
    switch (k) {
      case 0: x = -hw + r + d; y = -hh; break
      case 1: { const a = -Math.PI / 2 + d / r; x = hw - r + Math.cos(a) * r; y = -hh + r + Math.sin(a) * r; break }
      case 2: x = hw; y = -hh + r + d; break
      case 3: { const a = d / r; x = hw - r + Math.cos(a) * r; y = hh - r + Math.sin(a) * r; break }
      case 4: x = hw - r - d; y = hh; break
      case 5: { const a = Math.PI / 2 + d / r; x = -hw + r + Math.cos(a) * r; y = hh - r + Math.sin(a) * r; break }
      case 6: x = -hw; y = hh - r - d; break
      default: { const a = Math.PI + d / r; x = -hw + r + Math.cos(a) * r; y = -hh + r + Math.sin(a) * r }
    }
    pts.push(new THREE.Vector2(cx + x, cy + y))
  }
  return pts
}

function bridge(loops: { pts: THREE.Vector2[]; z: number }[]) {
  const pos: number[] = []
  const idx: number[] = []
  const n = loops[0].pts.length
  loops.forEach(({ pts, z }) => pts.forEach((p) => pos.push(p.x, p.y, z)))
  for (let l = 0; l < loops.length - 1; l++) {
    for (let i = 0; i < n; i++) {
      const a = l * n + i, b = l * n + ((i + 1) % n), c = (l + 1) * n + i, d = (l + 1) * n + ((i + 1) % n)
      idx.push(a, c, b, b, c, d)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function noiseTexture(size = 256, seed = 7) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const img = ctx.createImageData(size, size)
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < size * size; i++) {
    const v = 150 + rnd() * 60
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(6, 6)
  return t
}

function badgeTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, 128, 128)
  ctx.fillStyle = '#000'
  ctx.font = '800 58px "Archivo Variable", Arial, sans-serif'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('RD', 64, 68)
  const t = new THREE.CanvasTexture(c)
  return t
}

export function createMaterials() {
  const grain = noiseTexture()
  const plastic = new THREE.MeshPhysicalMaterial({
    color: '#d4ccb8', roughness: 0.6, roughnessMap: grain, bumpMap: grain, bumpScale: 0.6,
    clearcoat: 0.18, clearcoatRoughness: 0.55, sheen: 0.25, sheenColor: new THREE.Color('#fff6e2'), sheenRoughness: 0.8,
  })
  const plasticShade = plastic.clone(); plasticShade.color.set('#bdb6a3'); plasticShade.side = THREE.DoubleSide
  const keycap = new THREE.MeshPhysicalMaterial({ color: '#cfc7b3', roughness: 0.5, roughnessMap: grain, clearcoat: 0.25, clearcoatRoughness: 0.4 })
  const keycapDark = keycap.clone(); keycapDark.color.set('#a9a493')
  const dark = new THREE.MeshStandardMaterial({ color: '#2a2925', roughness: 0.85 })
  const slot = new THREE.MeshStandardMaterial({ color: '#0f0f0e', roughness: 0.9 })
  const cord = new THREE.MeshStandardMaterial({ color: '#c4bca8', roughness: 0.62 })
  return { plastic, plasticShade, keycap, keycapDark, dark, slot, cord, grain }
}
export type Materials = ReturnType<typeof createMaterials>

function taper(g: THREE.BufferGeometry, zStart: number, zEnd: number, sx: number, sy: number, yPivot: number) {
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i)
    if (z >= zStart) continue
    const k = Math.min(1, (zStart - z) / (zStart - zEnd))
    p.setX(i, p.getX(i) * (1 - sx * k))
    p.setY(i, yPivot + (p.getY(i) - yPivot) * (1 - sy * k))
  }
  p.needsUpdate = true
  g.computeVertexNormals()
}

export function buildMac(m: Materials) {
  const mac = new THREE.Group()
  const { W, H, D, BASE } = MAC
  const bodyH = H - BASE
  const cy = BASE + bodyH / 2
  const R = 0.14
  const bevel = 0.07
  const recess = { w: 2.02, h: 1.5, r: 0.13, cy: SCREEN.cy }

  // Shell: rounded profile extruded front to back, with the screen recess cut through.
  const shell = roundedRect(W - bevel * 2, bodyH - bevel * 2, R, 0, cy)
  shell.holes.push(roundedRect(recess.w + bevel * 2, recess.h + bevel * 2, recess.r + bevel, 0, recess.cy) as unknown as THREE.Path)
  const bodyGeo = new THREE.ExtrudeGeometry(shell, { depth: D - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 10 })
  bodyGeo.translate(0, 0, -D / 2 + bevel)
  taper(bodyGeo, -0.25, -D / 2 - bevel, 0.07, 0.05, BASE)
  const body = new THREE.Mesh(bodyGeo, m.plastic)
  body.castShadow = body.receiveShadow = true
  mac.add(body)

  // Screen recess: a sloped funnel from the bezel to the tube, slightly tilted back like the original.
  const n = 96
  const zf = D / 2
  const funnel = bridge([
    { pts: loop(recess.w + 0.012, recess.h + 0.012, recess.r + 0.004, n, 0, recess.cy), z: zf - bevel + 0.004 },
    { pts: loop(recess.w - 0.09, recess.h - 0.09, recess.r - 0.03, n, 0, recess.cy - 0.006), z: zf - 0.12 },
    { pts: loop(SCREEN.w + 0.07, SCREEN.h + 0.07, 0.075, n, 0, SCREEN.cy - 0.012), z: zf - 0.22 },
    { pts: loop(SCREEN.w + 0.02, SCREEN.h + 0.02, 0.05, n, 0, SCREEN.cy - 0.012), z: zf - 0.27 },
  ])
  const funnelMesh = new THREE.Mesh(funnel, m.plasticShade)
  funnelMesh.receiveShadow = true
  mac.add(funnelMesh)

  // Seam between the front bezel and the rear housing.
  const seamShape = roundedRect(W + 0.004, bodyH + 0.004, R + bevel, 0, cy)
  seamShape.holes.push(roundedRect(W - 0.04, bodyH - 0.04, R + bevel - 0.02, 0, cy) as unknown as THREE.Path)
  const seamMat = new THREE.MeshStandardMaterial({ color: '#8f8977', roughness: 0.8 })
  const seam = new THREE.Mesh(new THREE.ExtrudeGeometry(seamShape, { depth: 0.006, bevelEnabled: false, curveSegments: 10 }), seamMat)
  seam.position.z = D / 2 - 0.62
  mac.add(seam)

  // Recessed base band the case sits on.
  const base = new THREE.Mesh(new RoundedBoxGeometry(W - 0.34, BASE + 0.04, D - 0.8, 3, 0.03), new THREE.MeshStandardMaterial({ color: '#8d8879', roughness: 0.8 }))
  base.position.set(0, BASE / 2 - 0.02, 0.05)
  base.castShadow = base.receiveShadow = true
  mac.add(base)

  // Floppy slot with a raised lip.
  const lip = new THREE.Mesh(new RoundedBoxGeometry(0.98, 0.15, 0.04, 3, 0.02), m.plastic)
  lip.position.set(0.36, 0.98, zf + 0.005)
  lip.castShadow = true
  mac.add(lip)
  const slot = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.045, 0.04, 2, 0.012), m.slot)
  slot.position.set(0.36, 0.98, zf + 0.012)
  mac.add(slot)

  // Engraved badge where the original had its logo.
  const badgeMat = new THREE.MeshPhysicalMaterial({ color: '#cfc8b5', roughness: 0.6, bumpMap: badgeTexture(), bumpScale: -2.5, clearcoat: 0.1 })
  const badge = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.2, 0.02, 2, 0.02), badgeMat)
  badge.position.set(-0.84, 0.98, zf + 0.004)
  mac.add(badge)

  // Chin groove across the lower front.
  const groove = new THREE.Mesh(new THREE.BoxGeometry(W - 0.32, 0.012, 0.01), m.dark)
  groove.position.set(0, 0.5, zf + 0.002)
  mac.add(groove)

  // Top vents and the carry-handle recess.
  const topY = (z: number) => {
    const k = Math.min(1, Math.max(0, (-0.25 - z) / (-0.25 + D / 2 + bevel)))
    return BASE + bodyH * (1 - 0.05 * k)
  }
  const hz = -D / 2 + 0.2
  const handle = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.05, 0.16, 2, 0.02), m.slot)
  handle.position.set(0, topY(hz) - 0.02, hz)
  mac.add(handle)

  // Rear ports panel hint.
  const rear = new THREE.Mesh(new RoundedBoxGeometry(1.6, 0.5, 0.03, 2, 0.02), m.plasticShade)
  rear.position.set(0, 0.6, -D / 2 - 0.02)
  mac.add(rear)

  return mac
}

export function buildKeyboard(m: Materials) {
  const kb = new THREE.Group()
  const KW = 3.3, KD = 1.46
  const profile = new THREE.Shape()
  profile.moveTo(-KD / 2, 0)
  profile.lineTo(KD / 2, 0)
  profile.lineTo(KD / 2, 0.16)
  profile.quadraticCurveTo(KD / 2, 0.2, KD / 2 - 0.04, 0.2)
  profile.lineTo(-KD / 2 + 0.04, 0.32)
  profile.quadraticCurveTo(-KD / 2, 0.32, -KD / 2, 0.28)
  profile.lineTo(-KD / 2, 0)
  const geo = new THREE.ExtrudeGeometry(profile, { depth: KW - 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 6 })
  geo.rotateY(-Math.PI / 2)
  geo.translate((KW - 0.08) / 2, 0, 0)
  const shell = new THREE.Mesh(geo, m.plastic)
  shell.castShadow = shell.receiveShadow = true
  kb.add(shell)

  const rows: number[][] = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
    [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
    [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
    [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
    [1.5, 1.5, 9, 1.5, 1.5],
  ]
  const unit = 0.21
  const keyGeo = new RoundedBoxGeometry(1, 0.09, 1, 2, 0.04)
  const count = rows.reduce((a, r) => a + r.length, 0)
  const keys = new THREE.InstancedMesh(keyGeo, m.keycap, count)
  keys.castShadow = true
  keys.receiveShadow = true
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3()
  const slope = Math.atan2(0.12, KD - 0.08)
  q.setFromEuler(new THREE.Euler(slope, 0, 0))
  let k = 0
  const dark = new Set<number>()
  rows.forEach((row, ri) => {
    const total = row.reduce((a, b) => a + b, 0) * unit
    let x = -total / 2
    const z = -0.48 + ri * unit
    row.forEach((w, ci) => {
      const kw = w * unit - 0.025
      p.set(x + (w * unit) / 2, 0.3 - (z + KD / 2) * Math.tan(slope) + 0.04, z)
      s.set(kw, 1, unit - 0.025)
      mtx.compose(p, q, s)
      keys.setMatrixAt(k, mtx)
      if (w !== 1 && !(ri === 4 && ci === 2)) dark.add(k)
      x += w * unit
      k++
    })
  })
  const light = new THREE.Color('#d2cab6'), shade = new THREE.Color('#b3ad9c')
  for (let i = 0; i < count; i++) keys.setColorAt(i, dark.has(i) ? shade : light)
  kb.add(keys)
  return kb
}

export function buildMouse(m: Materials) {
  const mouse = new THREE.Group()
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.61, 0.34, 1.0, 4, 0.12), m.plastic)
  body.position.y = 0.17
  body.castShadow = body.receiveShadow = true
  mouse.add(body)
  const button = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.04, 0.34, 2, 0.018), m.keycap)
  button.position.set(0, 0.335, -0.27)
  mouse.add(button)
  return mouse
}

export function buildCord(points: THREE.Vector3[], m: Materials, coil = 0) {
  const base = new THREE.CatmullRomCurve3(points)
  let curve: THREE.Curve<THREE.Vector3> = base
  if (coil) {
    const pts: THREE.Vector3[] = []
    const N = 900
    const up = new THREE.Vector3(0, 1, 0)
    for (let i = 0; i <= N; i++) {
      const t = i / N
      const p = base.getPointAt(t)
      const tan = base.getTangentAt(t)
      const n1 = new THREE.Vector3().crossVectors(tan, up).normalize()
      const n2 = new THREE.Vector3().crossVectors(n1, tan).normalize()
      const a = t * coil * Math.PI * 2
      const ramp = Math.min(1, t * 12, (1 - t) * 12)
      pts.push(p.add(n1.multiplyScalar(Math.cos(a) * 0.045 * ramp)).add(n2.multiplyScalar(Math.sin(a) * 0.045 * ramp)))
    }
    curve = new THREE.CatmullRomCurve3(pts)
  }
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, coil ? 1400 : 120, coil ? 0.016 : 0.022, 6, false), m.cord)
  tube.castShadow = true
  return tube
}

export function contactShadow(w: number, d: number, strength = 0.5) {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64)
  g.addColorStop(0, `rgba(20,18,14,${strength})`)
  g.addColorStop(0.55, `rgba(20,18,14,${strength * 0.45})`)
  g.addColorStop(1, 'rgba(20,18,14,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128)
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }))
  mesh.rotation.x = -Math.PI / 2
  mesh.position.y = 0.002
  return mesh
}

export { mergeGeometries }
