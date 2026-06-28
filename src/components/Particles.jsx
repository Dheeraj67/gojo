// Floating glow particles as a single Points cloud with a tiny shader.
// One draw call, GPU-side vertical drift — cheap.

import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function Particles({ count = 260 }) {
  const ref = useRef()

  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const rand = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 12
      positions[i * 3 + 1] = Math.random() * 6
      positions[i * 3 + 2] = (Math.random() - 0.5) * 12
      rand[i] = Math.random()
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    g.setAttribute('aRand', new THREE.BufferAttribute(rand, 1))
    return g
  }, [count])

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uSize: { value: 26 },
          uColor: { value: new THREE.Color('#a78bfa') },
        },
        vertexShader: /* glsl */ `
          uniform float uTime; uniform float uSize; attribute float aRand;
          varying float vR;
          void main() {
            vR = aRand;
            vec3 p = position;
            p.y += sin(uTime * 0.4 + aRand * 6.2831) * 0.4;
            p.x += cos(uTime * 0.3 + aRand * 6.2831) * 0.2;
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_PointSize = uSize * (1.0 / -mv.z) * (0.5 + 0.5 * aRand);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor; varying float vR;
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            float a = smoothstep(0.5, 0.0, length(c));
            gl_FragColor = vec4(uColor, a * (0.4 + 0.4 * vR));
          }
        `,
      }),
    []
  )

  useFrame((s) => {
    material.uniforms.uTime.value = s.clock.elapsedTime
    if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.02
  })

  return <points ref={ref} geometry={geometry} material={material} />
}
