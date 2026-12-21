import * as THREE from "three";
import { useEffect, useState } from "react";

const LOGO_URL = "/jacksonville-jaguars-logo-transparent.png";
const LOGO_SCALE = 0.5; // share of the texture the logo covers

/**
 * Paints the logo into the middle of a square, transparent texture, once.
 * Wrapped round a sphere, the middle of the texture is a single patch, so the
 * logo appears once per orb rather than stretched round it.
 */
export function useJaguarDecal(isMobile: boolean) {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    let tex: THREE.CanvasTexture | null = null;
    let cancelled = false;
    const img = new Image();
    img.src = LOGO_URL;

    img
      .decode()
      .then(() => {
        if (cancelled) return;
        const size = isMobile ? 1024 : 2048;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const aspect = img.naturalWidth / img.naturalHeight;
        const w = aspect > 1 ? size * LOGO_SCALE : size * LOGO_SCALE * aspect;
        const h = aspect > 1 ? w / aspect : size * LOGO_SCALE;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);

        tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = isMobile ? 4 : 16;
        // A sphere's UVs are twice as wide as they are tall; this evens it out
        tex.repeat.set(1.15, 1);
        tex.offset.set((1 - tex.repeat.x) / 2, 0);
        setTexture(tex);
      })
      .catch(() => {
        // Without the logo the orbs still work, just plain
      });

    return () => {
      cancelled = true;
      tex?.dispose();
    };
  }, [isMobile]);

  return texture;
}
