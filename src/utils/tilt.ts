import type { Vector3Tuple } from "three";

export const REST_GRAVITY: Vector3Tuple = [0, -5, 0];
const TILT_STRENGTH = 16;

type PermissionedOrientation = {
  // iOS only: must be called from inside a tap handler
  requestPermission?: () => Promise<"granted" | "denied">;
};

export const tiltSupported =
  typeof window !== "undefined" && "DeviceOrientationEvent" in window;

/** Asks for motion access where the browser requires it (iOS Safari). */
export async function requestTilt(): Promise<boolean> {
  if (!tiltSupported) return false;
  const api = window.DeviceOrientationEvent as unknown as PermissionedOrientation;
  if (!api.requestPermission) return true;
  try {
    return (await api.requestPermission()) === "granted";
  } catch {
    return false;
  }
}

/**
 * Converts a device orientation (degrees) into gravity in screen space.
 * `screenAngle` is screen.orientation.angle, so landscape works too.
 */
export function tiltToGravity(
  beta: number,
  gamma: number,
  screenAngle: number
): Vector3Tuple {
  const rad = Math.PI / 180;
  const b = beta * rad;
  const g = gamma * rad;
  const a = screenAngle * rad;

  // Gravity in the device's own frame: x right, y up the screen, z out of it
  const dx = Math.sin(g) * Math.cos(b);
  const dy = -Math.sin(b);
  const dz = -Math.cos(b) * Math.cos(g);

  return [
    (dx * Math.cos(a) - dy * Math.sin(a)) * TILT_STRENGTH,
    (dx * Math.sin(a) + dy * Math.cos(a)) * TILT_STRENGTH,
    // Depth is damped so a phone lying flat doesn't pin orbs to the back wall
    dz * TILT_STRENGTH * 0.25,
  ];
}
