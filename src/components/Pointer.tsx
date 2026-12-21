import * as THREE from "three";
import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { BallCollider, RigidBody, type RapierRigidBody } from "@react-three/rapier";
import { isMobile } from "../utils/device";
import { queueBurst } from "../utils/burst";

interface PointerProps {
  /** Visible world size at z = 0, to map screen pixels into the scene. */
  width: number;
  height: number;
}

const RADIUS = isMobile ? 1.7 : 3;
const TAP_MS = 250;
const TAP_PX = 12;
const RING_SECONDS = 0.5;
const PARKED = { x: 0, y: 0, z: 60 }; // well behind the camera, out of the way

export function Pointer({ width, height }: PointerProps) {
  const canvas = useThree((s) => s.gl.domElement);
  const body = useRef<RapierRigidBody>(null);
  const visual = useRef<THREE.Mesh>(null);
  const ring = useRef<THREE.Mesh>(null);
  const ringMaterial = useRef<THREE.MeshBasicMaterial>(null);

  const view = useRef({ width, height });
  const active = useRef(false);
  const wasActive = useRef(false);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const ringAge = useRef(RING_SECONDS);

  useEffect(() => {
    view.current = { width, height };
  }, [width, height]);

  useEffect(() => {
    let down: { id: number; x: number; y: number; t: number } | null = null;

    const track = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target.current.x = ((e.clientX - r.left) / r.width - 0.5) * view.current.width;
      target.current.y = (0.5 - (e.clientY - r.top) / r.height) * view.current.height;
      active.current = true;
    };

    const onDown = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
      track(e);
    };
    const onMove = (e: PointerEvent) => {
      if (e.isPrimary) track(e);
    };
    const onUp = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      const isTap =
        down?.id === e.pointerId &&
        e.timeStamp - down.t < TAP_MS &&
        Math.hypot(e.clientX - down.x, e.clientY - down.y) < TAP_PX;
      if (isTap) {
        track(e);
        queueBurst({ ...target.current });
        ring.current?.position.set(target.current.x, target.current.y, 3);
        ringAge.current = 0;
        if (e.pointerType === "touch") navigator.vibrate?.(12);
      }
      down = null;
      // A lifted finger is gone; a mouse is still hovering
      if (e.pointerType !== "mouse") active.current = false;
    };
    const onEnd = () => {
      down = null;
      active.current = false;
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onEnd);
    canvas.addEventListener("pointerleave", onEnd);
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onEnd);
      canvas.removeEventListener("pointerleave", onEnd);
    };
  }, [canvas]);

  useFrame((_, delta) => {
    const rb = body.current;
    if (!rb) return;

    if (active.current !== wasActive.current) {
      wasActive.current = active.current;
      if (active.current) {
        // Appear under the finger rather than sweeping in from the last touch
        current.current = { ...target.current };
        rb.setTranslation({ ...target.current, z: 0 }, true);
      } else {
        // Move it away: a body that is only disabled can leave a hole behind
        rb.setTranslation(PARKED, true);
      }
      if (visual.current) visual.current.visible = active.current;
    }

    if (active.current) {
      // damp() feels the same at any frame rate, unlike a fixed lerp
      const c = current.current;
      c.x = THREE.MathUtils.damp(c.x, target.current.x, 14, delta);
      c.y = THREE.MathUtils.damp(c.y, target.current.y, 14, delta);
      rb.setNextKinematicTranslation({ x: c.x, y: c.y, z: 0 });
    }

    if (ring.current && ringMaterial.current) {
      // Cap the step so a first-use shader compile can't skip the animation
      ringAge.current = Math.min(
        ringAge.current + Math.min(delta, 1 / 20),
        RING_SECONDS
      );
      const p = ringAge.current / RING_SECONDS;
      ring.current.visible = p < 1;
      ring.current.scale.setScalar(0.5 + p * 4);
      ringMaterial.current.opacity = 0.8 * (1 - p);
    }
  });

  return (
    <>
      <RigidBody
        ref={body}
        type="kinematicPosition"
        colliders={false}
        position={[PARKED.x, PARKED.y, PARKED.z]}
      >
        {/* The collider is larger than the visual, so orbs part early */}
        <BallCollider args={[RADIUS]} />
        <mesh ref={visual} visible={false}>
          <sphereGeometry args={[0.5, 24, 24]} />
          <meshBasicMaterial
            color="#006778"
            transparent
            opacity={0.5}
            depthWrite={false}
          />
        </mesh>
      </RigidBody>

      <mesh ref={ring} visible={false} renderOrder={10}>
        <ringGeometry args={[0.92, 1, 64]} />
        <meshBasicMaterial
          ref={ringMaterial}
          color="#d7a22a"
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </mesh>
    </>
  );
}
