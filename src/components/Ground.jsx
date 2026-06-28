// Reflection floor via drei's MeshReflectorMaterial.
// Resolution is throttled on mobile (perf honesty).

import React from 'react'
import { MeshReflectorMaterial } from '@react-three/drei'

export default function Ground({ lowPerf = false }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <MeshReflectorMaterial
        blur={[300, 100]}
        resolution={lowPerf ? 512 : 1024}
        mixBlur={1}
        mixStrength={lowPerf ? 25 : 45}
        roughness={1}
        depthScale={1.1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#070310"
        metalness={0.6}
        mirror={0}
      />
    </mesh>
  )
}
