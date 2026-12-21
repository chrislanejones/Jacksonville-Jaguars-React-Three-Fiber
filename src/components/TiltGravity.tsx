import { useEffect } from "react";
import { useRapier } from "@react-three/rapier";
import { REST_GRAVITY, tiltToGravity } from "../utils/tilt";

/** While mounted, gravity follows the phone. Resets on unmount. */
export function TiltGravity() {
  const { world } = useRapier();

  useEffect(() => {
    const setGravity = ([x, y, z]: readonly number[]) => {
      world.gravity = { x, y, z };
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.beta === null || e.gamma === null) return;
      const angle = window.screen.orientation?.angle ?? 0;
      setGravity(tiltToGravity(e.beta, e.gamma, angle));
    };

    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("deviceorientation", onTilt);
      setGravity(REST_GRAVITY);
    };
  }, [world]);

  return null;
}
