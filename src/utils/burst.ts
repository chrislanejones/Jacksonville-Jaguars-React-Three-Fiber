export interface Burst {
  x: number;
  y: number;
}

/**
 * A tap waiting to be applied. Pointer events arrive between physics steps,
 * so a tap is queued here and the next step picks it up.
 */
let pending: Burst | null = null;

export function queueBurst(burst: Burst) {
  pending = burst;
}

export function takeBurst(): Burst | null {
  const burst = pending;
  pending = null;
  return burst;
}
