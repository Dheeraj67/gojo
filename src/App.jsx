// Layout shell: full-screen Canvas + premium overlay UI with live
// stiffness/damping/mass sliders and a BONK button that fires an impulse into
// the head. GSAP fades the UI in; a drag hint self-dismisses on first touch.

import React, { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Loader } from '@react-three/drei'
import gsap from 'gsap'

const Scene = lazy(() => import('./components/Scene'))

function Slider({ label, value, min, max, step, onChange, suffix }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
        <span>{label}</span>
        <span className="text-cyan-300/90">
          {value.toFixed(step < 1 ? 2 : 0)}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(parseFloat(e.target.value))}
      />
    </div>
  )
}

export default function App() {
  const toyRef = useRef(null)
  const uiTop = useRef(null)
  const uiPanel = useRef(null)
  const hintRef = useRef(null)

  const [params, setParams] = useState({ stiffness: 160, damping: 12, mass: 1 })
  const [showHint, setShowHint] = useState(true)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return
    const ctx = gsap.context(() => {
      gsap.from(uiTop.current, { y: -24, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.3 })
      gsap.from(uiPanel.current, { y: 28, opacity: 0, duration: 1, ease: 'power3.out', delay: 1.4 })
      gsap.from(hintRef.current, { opacity: 0, duration: 1, delay: 2 })
    })
    return () => ctx.revert()
  }, [])

  const dismissHint = () => {
    if (!showHint) return
    if (hintRef.current) {
      gsap.to(hintRef.current, {
        opacity: 0,
        duration: 0.5,
        onComplete: () => setShowHint(false),
      })
    } else {
      setShowHint(false)
    }
  }

  const set = (k) => (v) => setParams((p) => ({ ...p, [k]: v }))

  return (
    <div className="relative h-full w-full bg-[#05010f] text-white">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 1.9, 6], fov: 40, near: 0.1, far: 100 }}
      >
        <Suspense fallback={null}>
          <Scene ref={toyRef} params={params} onFirstInteract={dismissHint} />
        </Suspense>
      </Canvas>

      <Loader
        containerStyles={{ background: '#05010f' }}
        barStyles={{ background: 'linear-gradient(90deg,#22d3ee,#7c3aed)' }}
        dataStyles={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '12px', letterSpacing: '0.2em' }}
      />

      {/* TOP-LEFT identity */}
      <div ref={uiTop} className="pointer-events-none absolute left-6 top-6 select-none">
        <p className="font-mono text-[10px] tracking-[0.4em] text-cyan-400/80">
          CURSED ENERGY · 6 EYES
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-[0.18em] text-white/95">
          GOJO<span className="text-cyan-400"> // </span>BOBBLEHEAD
        </h1>
        <p className="mt-1 font-mono text-[10px] tracking-[0.25em] text-white/35">
          ORIGINAL CHIBI COLLECTIBLE · SPRING-DAMPER PHYSICS
        </p>
      </div>

      {/* center drag hint */}
      {showHint && (
        <div
          ref={hintRef}
          className="hint-pulse pointer-events-none absolute left-1/2 top-[18%] -translate-x-1/2 select-none text-center"
        >
          <p className="font-mono text-[11px] tracking-[0.3em] text-white/60">
            DRAG THE HEAD
          </p>
        </div>
      )}

      {/* BOTTOM control panel */}
      <div
        ref={uiPanel}
        className="absolute bottom-6 left-1/2 w-[min(92vw,440px)] -translate-x-1/2 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-md"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Slider label="Stiffness" value={params.stiffness} min={20} max={400} step={1} onChange={set('stiffness')} />
          <Slider label="Damping" value={params.damping} min={1} max={60} step={1} onChange={set('damping')} />
          <Slider label="Mass" value={params.mass} min={0.3} max={4} step={0.05} onChange={set('mass')} suffix="x" />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="font-mono text-[10px] tracking-[0.15em] text-white/40">
            HOVER · CLICK · DRAG
          </p>
          <button
            onClick={() => {
              dismissHint()
              toyRef.current?.bonk()
            }}
            className="rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 px-5 py-1.5 text-sm font-semibold text-black transition hover:brightness-110 active:scale-95"
          >
            BONK
          </button>
        </div>
      </div>
    </div>
  )
}
