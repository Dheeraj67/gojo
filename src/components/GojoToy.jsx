// Assembles the (mostly stationary) body + the spring-driven head, plus the
// breathing animation and the floating idle.

import React, { forwardRef, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import SpringHead from './SpringHead'
import AuraShell from './AuraShell'

const GojoToy = forwardRef(function GojoToy({ params, onFirstInteract }, ref) {
  const root = useRef()
  const body = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (root.current) root.current.position.y = Math.sin(t * 0.8) * 0.07 // soft float
    if (body.current) {
      body.current.scale.y = 1 + Math.sin(t * 1.5) * 0.018 // breathing
      body.current.scale.x = 1 - Math.sin(t * 1.5) * 0.01
    }
  })

  return (
    <group ref={root}>
      <AuraShell />

      {/* BODY — dark stylized outfit, stays put */}
      <group ref={body}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.42, 0.5, 12, 24]} />
          <meshStandardMaterial color="#12131c" roughness={0.7} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.95, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.42, 0.18, 24]} />
          <meshStandardMaterial color="#23263a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.55, 0.4]}>
          <boxGeometry args={[0.04, 0.55, 0.02]} />
          <meshStandardMaterial
            color="#7c3aed"
            emissive="#7c3aed"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.55, 0.6, 0.12, 32]} />
          <meshStandardMaterial color="#0c0d16" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>

      {/* HEAD on its spring */}
      <SpringHead
        ref={ref}
        stiffness={params.stiffness}
        damping={params.damping}
        mass={params.mass}
        onFirstInteract={onFirstInteract}
      />
    </group>
  )
})

export default GojoToy
