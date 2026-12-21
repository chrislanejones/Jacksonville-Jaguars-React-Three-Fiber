import { useMemo } from "react";
import { useThree } from "@react-three/fiber";

export const FOV = 35;
const MIN_WIDTH = 8.5; // world units that must always fit across the screen
const MIN_HEIGHT = 12.6; // ...and down it

export interface View {
  /** Visible world width at z = 0. */
  width: number;
  /** Visible world height at z = 0. */
  height: number;
  /** Camera distance that gives that view. */
  distance: number;
}

/** Camera distance and visible world size at z = 0, for any aspect ratio. */
export function useView(): View {
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);

  return useMemo(() => {
    const aspect = width / Math.max(height, 1) || 1;
    const h = Math.max(MIN_HEIGHT, MIN_WIDTH / aspect);
    const distance = h / 2 / Math.tan((FOV * Math.PI) / 360);
    return { width: h * aspect, height: h, distance };
  }, [width, height]);
}
