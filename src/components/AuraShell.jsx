// Fresnel-rim energy aura. Additive, depth-write off, pulsing.

import React, { useMemo, useRef } from 'react'
import { extend, useFrame } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'
import * as THREE from 'three'

const AuraMaterial = shaderMaterial(
  { uTime: 0, uColor: new THREE.Color('#8b5cf6') },
  /* glsl */ `
    varying vec3 vN;
    varying vec3 vView;
    void main() {
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vN = normalize(mat3(modelMatrix) * normal);
      vView = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  /* glsl */ `
    uniform float uTime;
    uniform vec3 uColor;
    varying vec3 vN;
    varying vec3 vView;
    void main() {
      float f = 1.0 - max(dot(normalize(vN), normalize(vView)), 0.0);
      f = pow(f, 2.6);
      float pulse = 0.55 + 0.45 * sin(uTime * 2.0);
      gl_FragColor = vec4(uColor * f * pulse * 1.8, f * 0.9);
    }
  `
)
extend({ AuraMaterial })

export default function AuraShell() {
  const mat = useRef()
  const geo = useMemo(() => new THREE.SphereGeometry(1.35, 48, 48), [])
  useFrame((s) => {
    if (mat.current) mat.current.uTime = s.clock.elapsedTime
  })
  return (
    <mesh geometry={geo} position={[0, 1.1, 0]}>
      {/* eslint-disable-next-line react/no-unknown-property */}
      <auraMaterial ref={mat} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  )
}
