import * as THREE from "three";
import { lazy, Suspense, useMemo } from "react";
import { Environment, PerspectiveCamera, useTexture } from "@react-three/drei";
import { Physics } from "@react-three/rapier";
import { Bounds } from "./Bounds";
import { Pointer } from "./Pointer";
import { Clump } from "./Clump";
import { TiltGravity } from "./TiltGravity";
import { isMobile } from "../utils/device";
import { REST_GRAVITY } from "../utils/tilt";
import { FOV, useView } from "../utils/useView";

const Effects = lazy(() => import("./Effects"));

const ORB_COUNT = isMobile ? 18 : 40;

export function Scene({ tilt }: { tilt: boolean }) {
  const view = useView();

  // The skyline is only reflected and refracted, never shown directly
  const skyline = useTexture("/JacksonvilleSkyline.jpg", (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.mapping = THREE.EquirectangularReflectionMapping;
  });

  // Slightly inside the screen edge: orbs nearer the camera look bigger
  const bounds = useMemo(
    () => ({
      x: Math.min(view.width / 2 - 0.6, 12),
      y: view.height / 2 - 0.6,
      z: 5,
    }),
    [view.width, view.height]
  );

  return (
    <>
      {/* Steps back on narrow screens so the whole clump always fits */}
      <PerspectiveCamera
        makeDefault
        fov={FOV}
        near={0.1}
        far={80}
        position={[0, 0, view.distance]}
      />
      <Environment map={skyline} />

      <ambientLight intensity={1.25} />
      {/* No distance falloff (decay 0), so keep this low or the glass washes out */}
      <spotLight
        intensity={0.4}
        angle={0.25}
        penumbra={1}
        decay={0}
        position={[30, 30, 30]}
        castShadow={!isMobile}
        shadow-mapSize={[1024, 1024]}
      />

      <Physics gravity={REST_GRAVITY} timeStep={1 / 60}>
        <Bounds {...bounds} />
        <Pointer width={view.width} height={view.height} />
        <Clump count={ORB_COUNT} bounds={bounds} />
        {tilt && <TiltGravity />}
      </Physics>

      {!isMobile && (
        <Suspense fallback={null}>
          <Effects />
        </Suspense>
      )}
    </>
  );
}
