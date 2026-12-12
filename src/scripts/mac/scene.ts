import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { buildCord, buildKeyboard, buildMac, buildMouse, contactShadow, createMaterials, MAC, SCREEN } from './model'
import { animated, paint, SCREEN_H, SCREEN_W, type ScreenId } from './screen'

interface Pose { az: number; el: number; dist: number; ty: number; tx: number }
const POSES: Record<ScreenId, Pose> = {
  hello: { az: -24, el: 9, dist: 16.5, ty: 1.55, tx: 0.55 },
  vault: { az: -14, el: 4, dist: 8.8, ty: 2.22, tx: 0 },
  backtest: { az: 13, el: 5, dist: 8.8, ty: 2.22, tx: 0 },
  soma: { az: 30, el: 13, dist: 15, ty: 1.55, tx: 0.45 },
  pal: { az: -21, el: 7, dist: 9.4, ty: 2.15, tx: 0 },
  clauseproof: { az: 3, el: 3, dist: 8.3, ty: 2.24, tx: 0 },
}

const vert = /* glsl */ `
varying vec2 vUv;
varying vec3 vN;
varying vec3 vView;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - wp.xyz);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`

const frag = /* glsl */ `
uniform sampler2D uCur;
uniform sampler2D uPrev;
uniform float uWipe;
uniform float uPower;
uniform vec2 uRes;
uniform vec2 uInset;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vView;

vec3 tube(sampler2D tex, vec2 uv) {
  vec2 px = 1.0 / uRes;
  float c = texture2D(tex, uv).r;
  float g = texture2D(tex, uv + vec2(px.x, 0.0)).r + texture2D(tex, uv - vec2(px.x, 0.0)).r
          + texture2D(tex, uv + vec2(0.0, px.y)).r + texture2D(tex, uv - vec2(0.0, px.y)).r;
  float v = c * 0.84 + g * 0.04;
  return mix(vec3(0.03, 0.033, 0.035), vec3(0.74, 0.77, 0.74), v);
}

void main() {
  vec2 uv = (vUv - uInset) / (1.0 - 2.0 * uInset);
  vec2 cc = uv - 0.5;
  uv = 0.5 + cc * (1.0 + dot(cc, cc) * 0.09);
  vec3 col = vec3(0.018, 0.02, 0.022);
  vec2 dq = abs(uv - 0.5) - vec2(0.5 - 0.03);
  float corner = length(max(dq, 0.0)) - 0.03;
  bool inside = corner < 0.0;
  if (inside) {
    float y = 1.0 - uv.y;
    vec3 a = tube(uCur, uv);
    vec3 b = tube(uPrev, uv);
    col = y < uWipe ? a : b;
    float edge = smoothstep(0.035, 0.0, abs(y - uWipe)) * step(uWipe, 0.999);
    col += vec3(0.25, 0.27, 0.24) * edge;
    float scan = 0.95 + 0.05 * sin(uv.y * uRes.y * 3.14159 * 2.0);
    col *= scan;
    // power-on: a bright line opens into the full raster
    float open = smoothstep(0.0, 0.6, uPower);
    float band = smoothstep(open * 0.52 + 0.004, open * 0.5, abs(uv.y - 0.5));
    col = mix(vec3(0.02), col, band) + vec3(0.6) * band * (1.0 - smoothstep(0.35, 1.0, uPower)) * step(open, 0.98);
  }
  vec2 q = vUv - 0.5;
  float vig = smoothstep(0.85, 0.25, length(q * vec2(1.0, 1.25)));
  col *= mix(0.55, 1.0, vig);
  // glass: soft studio reflection + fresnel
  float fres = pow(1.0 - max(dot(normalize(vN), normalize(vView)), 0.0), 3.0);
  float streak = smoothstep(0.32, 0.0, abs(vUv.x * 0.8 + vUv.y * 0.55 - 0.98)) * 0.07;
  float top = smoothstep(0.55, 1.0, vUv.y) * 0.05;
  col += vec3(0.85, 0.86, 0.9) * (fres * 0.28 + streak + top);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`

export interface MacHandle { destroy(): void }

const pause = () => new Promise<void>((r) => setTimeout(r, 0))

export async function mount(stage: HTMLElement, opts: { poster?: boolean } = {}): Promise<MacHandle> {
  const canvas = stage.querySelector('canvas') as HTMLCanvasElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let still = reduce.matches || !!opts.poster
  const onReduce = (e: MediaQueryListEvent) => { still = e.matches; kick() }
  reduce.addEventListener('change', onReduce)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.poster })
  renderer.setPixelRatio(Math.min(devicePixelRatio, opts.poster ? 2 : 1.75))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.AgXToneMapping
  renderer.toneMappingExposure = 1.04
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.VSMShadowMap
  renderer.shadowMap.autoUpdate = false

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  await pause()
  scene.environment = env
  scene.environmentIntensity = 0.42

  const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 80)

  const key = new THREE.DirectionalLight('#fff1da', 3.4)
  key.position.set(-7, 9.5, 6)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -5; key.shadow.camera.right = 5
  key.shadow.camera.top = 5; key.shadow.camera.bottom = -5
  key.shadow.camera.near = 2; key.shadow.camera.far = 25
  key.shadow.radius = 9
  key.shadow.blurSamples = 16
  key.shadow.bias = -0.0004
  scene.add(key)
  const rim = new THREE.DirectionalLight('#dfe6ff', 0.55)
  rim.position.set(7, 5, -6)
  scene.add(rim)
  scene.add(new THREE.HemisphereLight('#f4f3ee', '#9d978a', 0.22))

  const mats = createMaterials()
  const mac = buildMac(mats)
  scene.add(mac)
  await pause()
  const kb = buildKeyboard(mats)
  kb.position.set(0.15, 0, MAC.D / 2 + 1.35)
  kb.rotation.y = -0.05
  scene.add(kb)
  const mouse = buildMouse(mats)
  mouse.position.set(2.2, 0, MAC.D / 2 + 1.2)
  mouse.rotation.y = -0.16
  scene.add(mouse)
  scene.add(buildCord([
    new THREE.Vector3(2.15, 0.06, MAC.D / 2 + 0.7),
    new THREE.Vector3(1.95, 0.03, MAC.D / 2 + 0.2),
    new THREE.Vector3(1.75, 0.03, -0.4),
    new THREE.Vector3(1.05, 0.03, -MAC.D / 2 - 0.25),
    new THREE.Vector3(0.7, 0.35, -MAC.D / 2 - 0.05),
  ], mats))
  scene.add(buildCord([
    new THREE.Vector3(-0.9, 0.14, MAC.D / 2 + 0.64),
    new THREE.Vector3(-1.05, 0.025, MAC.D / 2 + 0.42),
    new THREE.Vector3(-1.4, 0.025, MAC.D / 2 + 0.28),
    new THREE.Vector3(-1.35, 0.025, MAC.D / 2 + 0.08),
    new THREE.Vector3(-0.95, 0.03, MAC.D / 2 + 0.06),
    new THREE.Vector3(-0.85, 0.24, MAC.D / 2 + 0.01),
  ], mats, 30))
  await pause()

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), new THREE.ShadowMaterial({ opacity: 0.16, color: '#2a261c' }))
  floor.position.z = 0.8
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)
  scene.add(contactShadow(MAC.W + 1.1, MAC.D + 1.1, 0.55))
  const kbShadow = contactShadow(3.7, 1.9, 0.3); kbShadow.position.set(0.15, 0.003, MAC.D / 2 + 1.35); scene.add(kbShadow)
  const mouseShadow = contactShadow(0.95, 1.35, 0.4); mouseShadow.position.set(2.2, 0.003, MAC.D / 2 + 1.2); scene.add(mouseShadow)

  // CRT: bulged glass carrying the 1-bit screen.
  const makeCanvas = () => {
    const c = document.createElement('canvas'); c.width = SCREEN_W; c.height = SCREEN_H
    const t = new THREE.CanvasTexture(c)
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false
    t.colorSpace = THREE.NoColorSpace
    return { c, ctx: c.getContext('2d', { willReadFrequently: true })!, t }
  }
  let cur = makeCanvas(), prev = makeCanvas()
  const glassW = SCREEN.w + 0.1, glassH = SCREEN.h + 0.1
  const glassGeo = new THREE.PlaneGeometry(glassW, glassH, 40, 28)
  const gp = glassGeo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i) / (glassW / 2), y = gp.getY(i) / (glassH / 2)
    gp.setZ(i, 0.07 * (1 - x * x * 0.85) * (1 - y * y * 0.85))
  }
  glassGeo.computeVertexNormals()
  const uniforms = {
    uCur: { value: cur.t }, uPrev: { value: prev.t }, uWipe: { value: 1 }, uPower: { value: still ? 1 : 0 },
    uRes: { value: new THREE.Vector2(SCREEN_W, SCREEN_H) },
    uInset: { value: new THREE.Vector2(0.13 / glassW, 0.11 / glassH) },
  }
  const glass = new THREE.Mesh(glassGeo, new THREE.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: frag }))
  glass.position.set(SCREEN.cx, SCREEN.cy - 0.012, MAC.D / 2 - 0.25)
  glass.rotation.x = -0.035
  mac.add(glass)

  // State
  const chapters = [...document.querySelectorAll<HTMLElement>('[data-screen]')]
  let screen: ScreenId = 'hello'
  let screenT = still ? 10 : 0
  let lastPaint = -1
  let wipeStart = -1
  const powerStart = performance.now() + 250
  const pose = { ...POSES.hello }
  const target = { ...POSES.hello }
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 }

  const repaint = () => { paint(cur.ctx, screen, screenT); cur.t.needsUpdate = true }
  const setScreen = (id: ScreenId) => {
    if (id === screen) return
    ;[cur, prev] = [prev, cur]
    uniforms.uPrev.value = prev.t
    uniforms.uCur.value = cur.t
    screen = id
    screenT = still ? 10 : 0
    repaint()
    wipeStart = still ? -1 : performance.now()
    uniforms.uWipe.value = still ? 1 : 0
    Object.assign(target, POSES[id])
    kick()
  }

  const pickChapter = () => {
    if (opts.poster) return
    const mid = innerHeight * 0.5
    let active: ScreenId = 'hello'
    for (const el of chapters) {
      const r = el.getBoundingClientRect()
      if (r.top < mid && r.bottom > innerHeight * 0.2) active = el.dataset.screen as ScreenId
    }
    setScreen(active)
  }

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    kick()
  }

  const placeCamera = () => {
    const az = THREE.MathUtils.degToRad(pose.az + pointer.x * 3.5)
    const el = THREE.MathUtils.degToRad(pose.el + pointer.y * 2.5)
    const fit = Math.max(1, 0.82 / camera.aspect)
    const d = pose.dist * fit
    const t = new THREE.Vector3(pose.tx, pose.ty, 0.2 + (pose.tx > 0.3 ? 0.6 : 0))
    camera.position.set(t.x + Math.sin(az) * Math.cos(el) * d, t.y + Math.sin(el) * d, t.z + Math.cos(az) * Math.cos(el) * d)
    camera.lookAt(t)
  }

  let raf = 0
  let visible = true
  let last = performance.now()
  const tick = (now: number) => {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    let busy = false
    const k = still ? 1 : 1 - Math.exp(-dt * 3.2)
    for (const key of Object.keys(target) as (keyof Pose)[]) {
      pose[key] += (target[key] - pose[key]) * k
      if (Math.abs(target[key] - pose[key]) > 0.002) busy = true
    }
    if (!still) {
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 4)
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 4)
      if (Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002) busy = true
    }
    if (!still && uniforms.uPower.value < 1) {
      uniforms.uPower.value = Math.min(1, Math.max(0, (now - powerStart) / 1100))
      busy = true
    }
    if (wipeStart >= 0) {
      uniforms.uWipe.value = Math.min(1, (now - wipeStart) / 420)
      if (uniforms.uWipe.value >= 1) wipeStart = -1
      busy = true
    }
    const powered = uniforms.uPower.value >= 0.6
    if (powered && !still) screenT += dt
    const dur = animated[screen]
    if (!still && powered && screenT <= dur + 0.2) {
      if (now - lastPaint > 70) { repaint(); lastPaint = now }
      busy = true
    }
    placeCamera()
    renderer.render(scene, camera)
    if (busy && visible) raf = requestAnimationFrame(tick)
  }
  function kick() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick) } }

  const onPointer = (e: PointerEvent) => {
    if (still) return
    pointer.tx = (e.clientX / innerWidth - 0.5) * 2
    pointer.ty = (e.clientY / innerHeight - 0.5) * -2
    kick()
  }
  const onScroll = () => pickChapter()
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick() })
  io.observe(stage)
  const ro = new ResizeObserver(resize)
  ro.observe(stage)
  addEventListener('pointermove', onPointer, { passive: true })
  addEventListener('scroll', onScroll, { passive: true })
  const onVis = () => { visible = document.visibilityState === 'visible'; if (visible) kick() }
  document.addEventListener('visibilitychange', onVis)

  repaint()
  resize()
  pickChapter()
  if (opts.poster) {
    screenT = 10
    repaint()
    uniforms.uPower.value = 1
  }
  renderer.shadowMap.needsUpdate = true
  placeCamera()
  await renderer.compileAsync(scene, camera)
  await pause()
  renderer.render(scene, camera)
  stage.dataset.ready = ''
  kick()

  return {
    destroy() {
      cancelAnimationFrame(raf)
      io.disconnect(); ro.disconnect()
      removeEventListener('pointermove', onPointer)
      removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVis)
      reduce.removeEventListener('change', onReduce)
      renderer.dispose()
      pmrem.dispose()
    },
  }
}
