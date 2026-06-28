// Bloom post-processing (+ subtle vignette). Bloom makes the emissive eyes /
// aura / energy seam read as "glowing".

import React from 'react'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'

export default function Effects({ lowPerf = false }) {
  return (
    <EffectComposer disableNormalPass multisampling={lowPerf ? 0 : 4}>
      <Bloom
        intensity={lowPerf ? 0.7 : 1.1}
        luminanceThreshold={0.6}
        luminanceSmoothing={0.25}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.25} darkness={0.85} />
    </EffectComposer>
  )
}
