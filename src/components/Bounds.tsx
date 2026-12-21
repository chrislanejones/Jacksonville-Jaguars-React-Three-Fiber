import { CuboidCollider } from "@react-three/rapier";

const T = 2; // thick walls, so fast orbs can't tunnel through

export interface BoxSize {
  x: number;
  y: number;
  z: number;
}

/** Invisible box round the visible area. Sizes are half-extents. */
export function Bounds({ x, y, z }: BoxSize) {
  return (
    // Colliders don't resize in place, so rebuild them when the screen changes
    <group key={`${x}-${y}-${z}`}>
      <CuboidCollider args={[x + T, T, z + T]} position={[0, -y - T, 0]} />
      <CuboidCollider args={[x + T, T, z + T]} position={[0, y + T, 0]} />
      <CuboidCollider args={[T, y + T, z + T]} position={[-x - T, 0, 0]} />
      <CuboidCollider args={[T, y + T, z + T]} position={[x + T, 0, 0]} />
      <CuboidCollider args={[x + T, y + T, T]} position={[0, 0, -z - T]} />
      <CuboidCollider args={[x + T, y + T, T]} position={[0, 0, z + T]} />
    </group>
  );
}
