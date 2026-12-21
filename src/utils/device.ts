/**
 * Decided once, before the first render, so phones never build the desktop
 * scene (transmission glass + post-processing) and then throw it away.
 * Touch-first devices count as mobile at any width, so landscape phones and
 * tablets do too.
 */
export const isMobile =
  window.matchMedia("(pointer: coarse)").matches ||
  Math.min(window.innerWidth, window.innerHeight) < 600;
