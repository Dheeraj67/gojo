// The animated head: oversized stylized head + visible coil spring, driven by
// useSpringPhysics. Handles hover-lean, click-bonk, drag-with-momentum, blink,
// hair-lag, breathing — all without rigid-body physics.

import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useEffect,
} from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useSpringPhysics } from '../hooks/useSpringPhysics'

// Build a helix curve once so the coil spring is a real tube, not a cylinder.
function makeHelixGeometry(coils = 5, radius = 0.16, height = 0.5, tube = 0.035) {
  const points = []
  const segments = coils * 24
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const a = t * Math.PI * 2 * coils
    points.push(new THREE.Vector3(Math.cos(a) * radius, t * height, Math.sin(a) * radius))
  }
  const curve = new THREE.CatmullRomCurve3(points)
  return new THREE.TubeGeometry(curve, segments, tube, 8, false)
}

const SpringHead = forwardRef(function SpringHead(
  { stiffness = 140, damping = 12, mass = 1, neckY = 1.02, headRest = 0.62, onFirstInteract },
  ref
) {
  const spring = useSpringPhysics({ stiffness, damping, mass })

  const headGroup = useRef()
  const coilRef = useRef()
  const hairRef = useRef()
  const leftEye = useRef()
  const rightEye = useRef()

  const [hovered, setHovered] = useState(false)
  const dragging = useRef(false)
  const interacted = useRef(false)
  const { pointer } = useThree()

  const hairLag = useMemo(() => new THREE.Vector3(), [])
  const blink = useRef({ next: 2 + Math.random() * 3, t: 0, closing: false, amount: 1 })
  const coilGeo = useMemo(() => makeHelixGeometry(), [])

  useEffect(() => {
    spring.setParams({ stiffness, damping, mass })
  }, [stiffness, damping, mass, spring])

  useImperativeHandle(ref, () => ({
    bonk() {
      const dir = (Math.random() - 0.5) * 2
      spring.addImpulse(0.9 * dir, 1.1 * -dir, 0.6)
    },
  }))

  const markInteract = () => {
    if (!interacted.current) {
      interacted.current = true
      onFirstInteract?.()
    }
  }

  const onOver = () => {
    setHovered(true)
    document.body.style.cursor = 'grab'
  }
  const onOut = () => {
    setHovered(false)
    document.body.style.cursor = 'auto'
  }
  const onDown = (e) => {
    e.stopPropagation()
    dragging.current = true
    document.body.style.cursor = 'grabbing'
    markInteract()
    if (e.target?.setPointerCapture) {
      try {
        e.target.setPointerCapture(e.pointerId)
      } catch (_) {}
    }
    spring.addImpulse((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 0.25)
  }
  const onUp = () => {
    dragging.current = false
    document.body.style.cursor = hovered ? 'grab' : 'auto'
    // We intentionally do NOT zero velocity — the spring keeps oscillating
    // back toward rest. That's the "release to continue oscillating" feel.
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime

    if (dragging.current) {
      spring.setTarget(-pointer.y * 0.6, pointer.x * 0.75, 0.15)
    } else if (hovered) {
      spring.setTarget(-pointer.y * 0.16, pointer.x * 0.2, 0)
    } else {
      spring.setTarget(Math.sin(t * 1.2) * 0.015, Math.cos(t * 0.9) * 0.02, 0)
    }

    const v = spring.update(delta)

    if (headGroup.current) {
      headGroup.current.rotation.x = v.x
      headGroup.current.rotation.z = -v.y
      headGroup.current.rotation.y = v.y * 0.5
      headGroup.current.position.y = neckY + headRest + v.z * 0.12
    }

    if (coilRef.current) {
      coilRef.current.rotation.x = v.x * 0.5
      coilRef.current.rotation.z = -v.y * 0.5
      coilRef.current.scale.y = 1 + v.z * 0.5 + spring.velocity.length() * 0.04
    }

    // hair lags behind head (frame-rate-independent lerp)
    hairLag.lerp(v, 1 - Math.pow(0.001, delta))
    if (hairRef.current) {
      hairRef.current.rotation.x = (v.x - hairLag.x) * 1.4
      hairRef.current.rotation.z = -(v.y - hairLag.y) * 1.4
    }

    // blink
    const b = blink.current
    b.t += delta
    if (!b.closing && b.t > b.next) {
      b.closing = true
      b.t = 0
    }
    if (b.closing) {
      b.amount = b.t < 0.07 ? 1 - b.t / 0.07 : Math.min(1, (b.t - 0.07) / 0.07)
      if (b.t > 0.14) {
        b.closing = false
        b.amount = 1
        b.t = 0
        b.next = 2 + Math.random() * 4
      }
    }
    const sy = Math.max(0.06, b.amount)
    if (leftEye.current) leftEye.current.scale.y = sy
    if (rightEye.current) rightEye.current.scale.y = sy
  })

  return (
    <group>
      {/* Visible coil spring on top of the neck */}
      <mesh ref={coilRef} geometry={coilGeo} position={[0, neckY, 0]} castShadow>
        <meshStandardMaterial color="#9aa3b2" metalness={0.9} roughness={0.25} />
      </mesh>

      {/* HEAD PIVOT */}
      <group ref={headGroup} position={[0, neckY + headRest, 0]}>
        <mesh
          castShadow
          onPointerOver={onOver}
          onPointerOut={onOut}
          onPointerDown={onDown}
          onPointerUp={onUp}
        >
          <sphereGeometry args={[0.62, 48, 48]} />
          <meshStandardMaterial color="#f2e9e1" roughness={0.55} metalness={0.05} />
        </mesh>

        {/* HAIR (white spikes), lags behind head */}
        <group ref={hairRef}>
          {Array.from({ length: 11 }).map((_, i) => {
            const a = (i / 11) * Math.PI * 2
            const r = 0.42
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * r, 0.42 + Math.sin(i) * 0.05, Math.sin(a) * r * 0.6]}
                rotation={[Math.sin(a) * 0.4, a, Math.cos(a) * 0.5]}
                castShadow
              >
                <coneGeometry args={[0.11, 0.34, 6]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} />
              </mesh>
            )
          })}
          <mesh position={[0, 0.6, 0.05]} rotation={[-0.2, 0, 0]} castShadow>
            <coneGeometry args={[0.16, 0.4, 7]} />
            <meshStandardMaterial color="#ffffff" roughness={0.4} />
          </mesh>
        </group>

        {/* BLINDFOLD band (thin, so eyes below stay visible) */}
        <mesh position={[0, 0.12, 0.5]} rotation={[0.05, 0, 0]}>
          <boxGeometry args={[1.0, 0.16, 0.18]} />
          <meshStandardMaterial color="#1a1d2e" roughness={0.6} metalness={0.2} />
        </mesh>

        {/* EYES (glowing cyan, blink via Y-scale) */}
        <mesh ref={leftEye} position={[-0.2, -0.04, 0.55]}>
          <sphereGeometry args={[0.1, 24, 24]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={rightEye} position={[0.2, -0.04, 0.55]}>
          <sphereGeometry args={[0.1, 24, 24]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </mesh>

        {/* tiny mouth */}
        <mesh position={[0, -0.28, 0.56]}>
          <boxGeometry args={[0.14, 0.03, 0.04]} />
          <meshStandardMaterial color="#2a2a33" />
        </mesh>
      </group>
    </group>
  )
})

export default SpringHead
