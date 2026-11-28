import { Component, lazy, Suspense, useEffect, useState } from 'react'

const DeviceScene = lazy(() => import('./DeviceScene'))

class SceneBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.warn('UNIT_01 scene fallback:', error.message) }
  render() { return this.state.failed ? <ScenePoster /> : this.props.children }
}


function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

function ScenePoster() {
  return (
    <div className="scene-poster" aria-hidden="true">
      <div className="poster-unit">
        <span className="poster-screen">RD</span>
      </div>
      <style>{`
        .scene-poster { position: fixed; inset: 0; z-index: 0; pointer-events: none; background: #000; overflow: hidden; }
        .scene-poster::before { content: ''; position: absolute; inset: 0; background-image: radial-gradient(circle, #242424 1px, transparent 1px); background-size: 28px 28px; opacity: .32; transform: perspective(500px) rotateX(64deg) translateY(28vh) scale(1.8); transform-origin: bottom; }
        .poster-unit { position: absolute; left: 50%; top: 48%; width: min(24vw, 230px); aspect-ratio: .78; transform: translate(-50%, -50%); border: 1px solid #e8e8e8; outline: 1px solid rgba(232,232,232,.28); outline-offset: 18px; }
        .poster-unit::before, .poster-unit::after { content: ''; position: absolute; border: 1px solid rgba(232,232,232,.72); }
        .poster-unit::before { inset: 16% 12% 46%; background: #020202; }
        .poster-unit::after { left: 12%; right: 12%; bottom: 14%; height: 5%; border-width: 1px 0 0; }
        .poster-screen { position: absolute; inset: 19% 16% 50%; z-index: 1; display: grid; place-items: center; color: #e8e8e8; font-family: var(--font-display); font-size: clamp(34px, 5vw, 68px); text-shadow: 0 0 16px rgba(255,255,255,.24); }
        @media (max-width: 720px) { .poster-unit { width: 42vw; } }
      `}</style>
    </div>
  )
}

export default function LazyScene() {
  const [load, setLoad] = useState(false)
  const [reduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    let cancelled = false
    const start = () => { if (!cancelled && webglAvailable()) setLoad(true) }
    const constrained = window.innerWidth <= 720
      || window.matchMedia('(max-width: 720px), (pointer: coarse)').matches
      || navigator.hardwareConcurrency <= 4
      || navigator.deviceMemory <= 4

    if (!constrained) {
      if ('requestIdleCallback' in window) {
        const id = window.requestIdleCallback(start, { timeout: 900 })
        return () => { cancelled = true; window.cancelIdleCallback(id) }
      }
      const id = window.setTimeout(start, 450)
      return () => { cancelled = true; window.clearTimeout(id) }
    }

    const events = ['scroll', 'pointerdown', 'touchstart', 'keydown']
    const onIntent = () => window.setTimeout(start, 120)
    events.forEach((event) => window.addEventListener(event, onIntent, { once: true, passive: true }))
    return () => {
      cancelled = true
      events.forEach((event) => window.removeEventListener(event, onIntent))
    }
  }, [])

  if (reduced || !load) return <ScenePoster />
  return <SceneBoundary><Suspense fallback={<ScenePoster />}><DeviceScene /></Suspense></SceneBoundary>
}
