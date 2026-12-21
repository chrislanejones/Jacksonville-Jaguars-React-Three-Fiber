# Jacksonville Jaguars React Three Fiber

![Orbs with the Jacksonville Jaguars Logo](./Jaguar-Orbs.png)

View on CodeSandbox [jacksonville-jaguars-object-clump](https://codesandbox.io/p/sandbox/jacksonville-jaguars-object-clump-forked-xdmpmq?file=%2Fsrc%2FApp.js)

A React Three Fiber experience: glass orbs carrying the Jacksonville Jaguars logo, driven by a physics simulation you can push, burst and tilt.

## 🆕 2026 Update

A full rebuild on current libraries, focused on phones and on making the physics behave the same on every screen.

**Fixes**

- **The site loads again.** `index.html` pointed at `src/main.jsx`, which no longer existed after the move to TypeScript.
- **Same feel at any frame rate.** The pull toward the centre used to run once per drawn frame with a hard-coded 60 fps step. It now runs once per physics step, so orbs behave the same at 30, 60, 90 or 120 Hz.
- **Orbs always fit the screen.** The camera steps back on narrow screens and the invisible walls are sized to what you can see, in portrait and landscape. Orbs left outside after rotating the phone are brought back in.
- **Logos face you.** Each orb turns gently until the Jaguar looks at the viewer, upright, instead of spinning away and showing blank glass.
- **The touch "hand" behaves.** It appears under your finger instead of sweeping in from the last touch, and disappears when you lift your finger.
- **No more page bounce on iOS** while dragging, and no text selection or callouts on long-press.

**New**

- **Tap or click to burst:** a shockwave pushes nearby orbs away, with a gold ring and a short vibration on phones that support it.
- **Tilt to roll (phones):** gravity follows the way you hold the device. Needs HTTPS; iOS asks for permission first.
- An on-screen hint that fades after a few seconds.

**Faster**

- One physics-driven mesh for the orbs; the logos share its transform buffer, so nothing is copied each frame.
- Post-processing (N8AO + SMAA) is only downloaded on desktop.
- Resolution drops automatically if a device can't keep up, and recovers when it can.
- The background animation moves a GPU layer instead of repainting the whole page every frame.

**Upgraded**

| Package | Before | Now |
| --- | --- | --- |
| React | 19.2 | 19.3 |
| three | 0.182 | 0.187 |
| @react-three/fiber | 9.4 | 9.8 |
| @react-three/drei | 10.7.7 | 10.7.9 |
| @react-three/postprocessing | 3.0 | 3.2 |
| Vite | 7 (Rollup) | 8 (Rolldown) |
| TypeScript | 5.9 | 6.0 |
| ESLint | 9 (no config, `lint` failed) | 10 with a flat config, typescript-eslint and the React Compiler hook rules |

## ✨ Features

- **Physics-Driven Orbs**: 40 (desktop) / 18 (mobile) glass spheres with gravity and collisions, powered by Rapier
- **Push**: move your mouse, or drag a finger, to shove the orbs around
- **Burst**: tap or click to send a shockwave through the clump
- **Tilt**: on phones, gravity can follow the device
- **Glass Material**: physically based transmission, refraction and clearcoat on desktop
- **Environment Mapping**: the Jacksonville skyline reflected and refracted through the glass
- **Animated Background**: the "Prowl" gradient drifts slowly across the screen
- **Post-Processing**: ambient occlusion (N8AO) and anti-aliasing (SMAA) on desktop

## 🎮 Interaction

- **Desktop**: move the mouse to push, click to burst
- **Mobile**: drag to push, tap to burst, and press **Tilt to roll** for motion control
- The orbs spring back to the centre on their own

## 🏗️ Architecture

```
src/
├── components/
│   ├── Scene.tsx          # Camera, lighting, environment and physics world
│   ├── Clump.tsx          # Orbs: forces, glass and logos
│   ├── Bounds.tsx         # Invisible walls, sized to the screen
│   ├── Pointer.tsx        # Mouse/touch pusher and tap bursts
│   ├── TiltGravity.tsx    # Gravity from device orientation
│   └── Effects.tsx        # Desktop-only post-processing (lazy-loaded)
├── utils/
│   ├── device.ts          # Mobile/desktop decision, made once at startup
│   ├── useView.ts         # Camera distance for any aspect ratio
│   ├── tilt.ts            # Motion permission and orientation maths
│   ├── burst.ts           # Hands a tap from the pointer to the physics step
│   └── useJaguarDecal.ts  # Builds the logo texture once
├── App.tsx                # Canvas, resolution control, on-screen UI
├── main.tsx               # Entry point
└── index.css              # Animated background + full-screen styling
```

## 🚀 Performance Highlights

- **Frame-Rate Independent**: forces run per fixed physics step (1/60 s)
- **Instanced Rendering**: one draw call for the orbs and one for the logos, sharing a single transform buffer
- **Adaptive Resolution**: pixel ratio capped at 1.75x on mobile and 1.5x on desktop, dropping to 1x if the device struggles
- **Mobile Materials**: opaque `meshStandardMaterial` instead of transmission, and no shadows
- **Lazy Post-Processing**: N8AO and SMAA are only downloaded on desktop
- **Texture Size**: 1024px logo texture on mobile, 2048px on desktop, generated once at load

## 🎨 Visual Details

| Property                  | Value                  |
| ------------------------- | ---------------------- |
| Glass IOR                 | 1.45                   |
| Transmission              | 100% (desktop only)    |
| Roughness                 | 0.06                   |
| Clearcoat                 | 1.0                    |
| Attenuation Color         | Jaguars Teal (#006778) |
| Environment Map Intensity | 1.6x                   |
| Burst Ring                | Jaguars Gold (#d7a22a) |

## 📦 Dependencies

- `react` - UI framework
- `three` - 3D graphics engine
- `@react-three/fiber` - React renderer for Three.js
- `@react-three/rapier` - Rapier physics engine (WASM)
- `@react-three/drei` - R3F helpers (camera, environment, textures, performance monitor)
- `@react-three/postprocessing` + `postprocessing` - post-processing effects

> **Note**: This project previously used `@react-three/cannon` for physics but moved to `@react-three/rapier` for better mobile support. Cannon uses Web Workers, which can fail silently on iOS Safari.

## 🔧 Getting Started

Requires Node 20.19+ or 22.12+ (for Vite 8) and pnpm.

```bash
pnpm install
pnpm dev          # start the dev server
pnpm typecheck    # TypeScript
pnpm lint         # ESLint
pnpm build        # type-check, then build to dist/
pnpm preview      # serve the production build
```

Tilt control needs HTTPS. To try it on a phone during development, use a tunnel or deploy a preview (Vercel serves HTTPS).
