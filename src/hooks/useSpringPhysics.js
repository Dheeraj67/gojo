// Imperative spring-damper controller for bobblehead motion.
//
// Why an imperative API instead of React state: running the integrator through
// useState would re-render every frame and tank the framerate. We mutate
// THREE.Vector3s in place and read them in useFrame. No React renders in the
// hot loop.
//
// Model: F = -k * (x - target) - c * v     (Hooke's law + viscous damping)
//        a = F / m
// Integrated with semi-implicit (symplectic) Euler, dt-clamped + substepped so
// it stays stable even at high stiffness — this is what delivers the "stable at
// 60 FPS, no blow-ups" requirement without a rigid-body physics engine.

import { useRef } from 'react'
import * as THREE from 'three'

const _force = new THREE.Vector3()
const _imp = new THREE.Vector3()

export function useSpringPhysics({ stiffness = 140, damping, mass = 1 } = {}) {
  const state = useRef({
    value: new THREE.Vector3(0, 0, 0), // x: pitch, y: yaw/roll, z: vertical bounce
    velocity: new THREE.Vector3(0, 0, 0),
    target: new THREE.Vector3(0, 0, 0),
    stiffness,
    mass,
    // critical damping = 2*sqrt(k*m); default slightly under for a lively bobble
    damping: damping ?? 2 * Math.sqrt(stiffness * mass) * 0.55,
  })

  const api = useRef({
    setTarget(x, y, z = 0) {
      state.current.target.set(x, y, z)
    },
    addImpulse(x, y, z = 0) {
      state.current.velocity.add(_imp.set(x, y, z))
    },
    setParams({ stiffness, damping, mass }) {
      const s = state.current
      if (typeof stiffness === 'number') s.stiffness = stiffness
      if (typeof mass === 'number') s.mass = mass
      if (typeof damping === 'number') s.damping = damping
      else s.damping = 2 * Math.sqrt(s.stiffness * s.mass) * 0.55
    },
    update(dt) {
      const s = state.current
      const clamped = Math.min(dt, 1 / 30) // guard against tab-refocus hitches
      const steps = 4
      const h = clamped / steps
      for (let i = 0; i < steps; i++) {
        _force.copy(s.value).sub(s.target).multiplyScalar(-s.stiffness)
        _force.addScaledVector(s.velocity, -s.damping)
        _force.divideScalar(s.mass)
        s.velocity.addScaledVector(_force, h)
        s.value.addScaledVector(s.velocity, h)
      }
      return s.value
    },
    get value() {
      return state.current.value
    },
    get velocity() {
      return state.current.velocity
    },
  })

  return api.current
}
