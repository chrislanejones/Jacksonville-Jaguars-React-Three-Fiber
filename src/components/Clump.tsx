import * as THREE from "three";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import {
  BallCollider,
  InstancedRigidBodies,
  useBeforePhysicsStep,
  type InstancedRigidBodyProps,
  type RapierRigidBody,
} from "@react-three/rapier";
import { useJaguarDecal } from "../utils/useJaguarDecal";
import { isMobile } from "../utils/device";
import type { BoxSize } from "./Bounds";
import { takeBurst } from "../utils/burst";

const rfs = THREE.MathUtils.randFloatSpread;
const clamp = THREE.MathUtils.clamp;

const RADIUS = 1;
const SPRING = 8; // pull toward the centre
const SOFTENING = 0.25; // eases the pull off with distance
const FACE_VIEWER = 5; // how eagerly logos turn back toward the camera
const BURST_SPEED = 34;
const BURST_RADIUS = 7;

// Scratch objects, reused so the physics loop never allocates
const pos = new THREE.Vector3();
const push = new THREE.Vector3();
const quat = new THREE.Quaternion();
const forward = new THREE.Vector3();
const up = new THREE.Vector3();
const FORWARD = new THREE.Vector3(0, 0, 1);
const UP = new THREE.Vector3(0, 1, 0);

interface ClumpProps {
  count: number;
  bounds: BoxSize;
}

export function Clump({ count, bounds }: ClumpProps) {
  const bodies = useRef<(RapierRigidBody | null)[]>(null);
  const glass = useRef<THREE.InstancedMesh>(null);
  const decal = useRef<THREE.InstancedMesh>(null);
  const decalTex = useJaguarDecal(isMobile);

  const instances = useMemo<InstancedRigidBodyProps[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: `orb-${i}`,
        position: [rfs(6), rfs(8), rfs(6)],
        rotation: [rfs(1.2), rfs(1.2), rfs(0.8)],
      })),
    [count]
  );

  // The middle of the texture sits on a sphere's +X side; turn it to face +Z.
  const decalGeometry = useMemo(
    () => new THREE.SphereGeometry(RADIUS * 1.015, 48, 32).rotateY(-Math.PI / 2),
    []
  );
  useEffect(() => () => decalGeometry.dispose(), [decalGeometry]);

  // Rapier writes the orb transforms into the glass mesh. Sharing that buffer
  // moves the logos too, with no per-frame copying.
  useLayoutEffect(() => {
    if (glass.current && decal.current) {
      decal.current.instanceMatrix = glass.current.instanceMatrix;
    }
  }, [decalTex, count]);

  // Runs once per fixed physics step, not once per drawn frame, so the pull
  // balances gravity the same way at 30, 60 or 120 Hz.
  useBeforePhysicsStep((world) => {
    const dt = world.timestep;
    const hit = takeBurst();

    // Rotating the phone moves the walls; bring back anything left outside.
    const bx = Math.max(bounds.x - RADIUS, 0);
    const by = Math.max(bounds.y - RADIUS, 0);
    const bz = Math.max(bounds.z - RADIUS, 0);

    for (const body of bodies.current ?? []) {
      if (!body) continue;
      const t = body.translation();
      const mass = body.mass();

      const x = clamp(t.x, -bx, bx);
      const y = clamp(t.y, -by, by);
      const z = clamp(t.z, -bz, bz);
      if (x !== t.x || y !== t.y || z !== t.z) {
        body.setTranslation({ x, y, z }, true);
      }
      pos.set(x, y, z);

      push
        .copy(pos)
        .multiplyScalar((-SPRING * dt * mass) / (1 + pos.length() * SOFTENING));
      body.applyImpulse(push, true);

      if (hit) {
        push.set(x - hit.x, y - hit.y, z);
        const distance = push.length();
        if (distance < BURST_RADIUS) {
          const speed = BURST_SPEED * (1 - distance / BURST_RADIUS);
          body.applyImpulse(push.setLength(speed * mass), true);
        }
      }

      // Gentle torque that turns the logo round to face the viewer, upright
      const r = body.rotation();
      quat.set(r.x, r.y, r.z, r.w);
      forward.copy(FORWARD).applyQuaternion(quat).cross(FORWARD);
      up.copy(UP).applyQuaternion(quat).cross(UP);
      // 0.4 m r² is the moment of inertia of a solid sphere
      forward
        .add(up)
        .multiplyScalar(FACE_VIEWER * 0.4 * mass * RADIUS * RADIUS * dt);
      body.applyTorqueImpulse(forward, true);
    }
  });

  return (
    <group>
      <InstancedRigidBodies
        ref={bodies}
        instances={instances}
        colliders={false}
        colliderNodes={[
          <BallCollider
            key="ball"
            args={[RADIUS]}
            friction={0.05} // slippery, so logos can turn while packed tight
            restitution={0.3}
          />,
        ]}
        linearDamping={0.85}
        angularDamping={0.9}
      >
        <instancedMesh
          ref={glass}
          args={[undefined, undefined, count]}
          castShadow={!isMobile}
          receiveShadow={!isMobile}
          frustumCulled={false}
        >
          <sphereGeometry args={[RADIUS, 48, 32]} />
          {isMobile ? (
            // Opaque: no transmission pass and no see-through sorting glitches
            <meshStandardMaterial
              color="#006778"
              roughness={0.12}
              metalness={0.1}
              envMapIntensity={1.5}
            />
          ) : (
            <meshPhysicalMaterial
              transmission={1}
              roughness={0.06}
              thickness={1.2}
              ior={1.45}
              clearcoat={1}
              clearcoatRoughness={0.08}
              envMapIntensity={1.6}
              attenuationColor="#006778"
              attenuationDistance={3}
            />
          )}
        </instancedMesh>
      </InstancedRigidBodies>

      {decalTex && (
        <instancedMesh
          ref={decal}
          args={[decalGeometry, undefined, count]}
          frustumCulled={false}
        >
          <meshStandardMaterial
            map={decalTex}
            transparent
            alphaTest={0.5}
            depthWrite={false}
            polygonOffset
            polygonOffsetFactor={-2}
            polygonOffsetUnits={-2}
            roughness={0.6}
            metalness={0}
          />
        </instancedMesh>
      )}
    </group>
  );
}
