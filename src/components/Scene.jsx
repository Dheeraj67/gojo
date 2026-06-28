// Ties the world together: lights, toy, floor, particles, camera, effects.
// Lazy-loaded by App so the heavy three/r3f bundle is split.

import React, { Suspense, forwardRef, useMemo, useRef, useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { OrbitControls, AdaptiveDpr, Preload } from '@react-three/drei'
import gsap from 'gsap'
import Lights from './Lights'
import Ground from './Ground'
import Particles from './Particles'
import Effects from './Effects'
import GojoToy from './GojoToy'

// Cinematic push-in on load (respects reduced-motion).
function IntroCamera() {
  const { camera } = useThree()
  const done = useRef(false)
  useEffect(() => {
    if (done.current) return
    done.current = true
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      camera.position.set(0, 1.9, 6)
      return
    }
    camera.position.set(0, 3.4, 11)
    gsap.to(camera.position, {
      x: 0,
      y: 1.9,
      z: 6,
      duration: 2.2,
      ease: 'power3.out',
    })
  }, [camera])
  return null
}

const Scene = forwardRef(function Scene({ params, onFirstInteract }, toyRef) {
  const lowPerf = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent)),
    []
  )

  return (
    <>
      <color attach="background" args={['#05010f']} />
      <fog attach="fog" args={['#05010f', 8, 22]} />

      <Lights />
      <IntroCamera />

      <Suspense fallback={null}>
        <GojoToy ref={toyRef} params={params} onFirstInteract={onFirstInteract} />
        <Ground lowPerf={lowPerf} />
        <Particles count={lowPerf ? 140 : 260} />
        <Preload all />
      </Suspense>

      <Effects lowPerf={lowPerf} />

      <OrbitControls
        makeDefault
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
        enableDamping
        dampingFactor={0.06}
        target={[0, 1.6, 0]}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 1.9}
      />

      <AdaptiveDpr pixelated={false} />
    </>
  )
})

export default Scene
