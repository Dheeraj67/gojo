# GOJO // Bobblehead

An original chibi collectible bobblehead inspired by Satoru Gojo — built with React, Vite, Three.js, and React Three Fiber. The head runs on a **custom spring-damper physics controller** (not a rigid-body engine), which is what keeps it stable at 60 FPS with no clipping.

> Original stylized design. Not a reproduction of any copyrighted artwork.

---

## Run it locally

You need **Node.js 18 or 20** and npm. Check first:

```bash
node -v   # must print v18.x or v20.x
```

If that errors, install Node from https://nodejs.org (LTS) before doing anything else.

Then, from this folder:

```bash
npm install     # downloads dependencies (needs internet, ~1–2 min)
npm run dev      # starts the dev server
```

Open the URL it prints (usually **http://localhost:5173**).

### Build for production

```bash
npm run build      # outputs to /dist
npm run preview    # serves the built /dist locally
```

---

## Controls

| Action | What happens |
|---|---|
| **Hover** the head | It leans gently toward your cursor |
| **Click / tap** | Quick wobble |
| **Drag** the head | Follows with momentum |
| **Release** | Keeps oscillating, settles via spring-damper |
| **BONK** button | Fires a random impulse |
| **Stiffness / Damping / Mass** sliders | Live-tune the physics feel |
| **Drag empty space** | Slight camera orbit (zoom disabled, slow auto-rotate) |

Works with mouse and touch.

---

## Project structure

```
src/
 ├── components/
 │    ├── GojoToy.jsx        # body + head assembly, breathing + float
 │    ├── SpringHead.jsx     # the physics-driven head (hover/click/drag/blink/hair)
 │    ├── AuraShell.jsx      # fresnel energy aura shader
 │    ├── Scene.jsx          # world: lights, floor, particles, camera, effects
 │    ├── Lights.jsx         # purple/blue ambient + shadow key light
 │    ├── Particles.jsx      # GPU points cloud (single draw call)
 │    ├── Ground.jsx         # reflection floor (throttled on mobile)
 │    ├── Effects.jsx        # bloom + vignette post-processing
 │    └── ErrorBoundary.jsx  # WebGL failure fallback
 ├── hooks/
 │    └── useSpringPhysics.js  # substepped semi-implicit Euler integrator
 ├── App.jsx                 # overlay UI + canvas
 └── main.jsx
```

---

## How the physics works

`useSpringPhysics.js` integrates Hooke's law plus viscous damping:

```
F = -k·(x − target) − c·v
a = F / m
```

It uses **semi-implicit (symplectic) Euler** with `dt` clamping and 4 substeps per frame, so it stays stable even when you crank stiffness to the max. The integrator mutates `THREE.Vector3`s in place and is read inside `useFrame` — **no React re-renders in the animation loop**.

Default damping is set just under critical (`2·√(k·m)·0.55`) for a lively bobble.

---

## Performance notes

- Mobile / small screens auto-drop to lower reflector resolution, fewer particles, no MSAA, and gentler bloom.
- `AdaptiveDpr` lowers pixel ratio automatically if the framerate sags.
- If the **reflection floor** stutters on your target phone, swap `MeshReflectorMaterial` in `Ground.jsx` for a plain `meshStandardMaterial` — biggest single perf win.
- DPR is capped at 2.

---

## Tech

React 18 · Vite 5 · Three.js · React Three Fiber 8 · drei · @react-three/postprocessing · GSAP · Tailwind CSS

## Troubleshooting

- **`npm install` fails with peer-dependency errors** → you're likely on React 19 / R3F v9 mismatch. These versions are pinned to React 18 + R3F 8 on purpose; don't bump them individually.
- **Blank screen, "scene didn't load"** → enable hardware acceleration / WebGL in your browser, then reload.
- **Fonts look plain** → the page uses Google Fonts; if you're offline they fall back to system fonts, which is fine.
