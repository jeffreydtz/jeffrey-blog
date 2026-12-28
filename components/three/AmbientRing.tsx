"use client";

import type { RingSpec } from "./ringScene";
import { useRingScene } from "./useRingScene";

/* Anillo de grabado y su trazo de buril, casi estáticos. En pantallas
   angostas no hay margen libre: cruzaría el texto, así que no se monta. */
const RINGS: RingSpec = {
  fov: 40,
  distance: 4,
  follow: 0.16,
  rings: [
    {
      radius: 1.2,
      tube: 0.014,
      opacity: 0.34,
      tilt: 1.12,
      roll: 0.24,
      speed: 0.05,
    },
    {
      radius: 1.06,
      tube: 0.006,
      opacity: 0.3,
      tilt: 1.3,
      roll: -0.2,
      speed: -0.07,
    },
  ],
};

export function AmbientRing() {
  const host = useRingScene(RINGS);
  return (
    <div
      ref={host}
      aria-hidden="true"
      className="pointer-events-none absolute right-0 top-1/2 z-0 hidden size-3xl -translate-y-1/2 sm:block"
    />
  );
}
