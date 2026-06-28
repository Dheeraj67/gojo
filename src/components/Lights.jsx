// Purple/blue ambient mood + one shadow-casting key light.

import React from 'react'

export default function Lights() {
  return (
    <>
      <ambientLight intensity={0.25} color="#5b6cff" />

      <directionalLight
        castShadow
        position={[4, 6, 4]}
        intensity={1.4}
        color="#cdd6ff"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-radius={6}
      >
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.1, 30]} />
      </directionalLight>

      <pointLight position={[-4, 3, 2]} intensity={40} color="#7c3aed" distance={20} decay={2} />
      <pointLight position={[2, 4, -4]} intensity={45} color="#3b82f6" distance={20} decay={2} />
      <spotLight
        position={[0, 3, 5]}
        angle={0.5}
        penumbra={0.8}
        intensity={25}
        color="#22d3ee"
        distance={15}
        decay={2}
      />
    </>
  )
}
