"use client";

import type { RingSpec } from "./ringScene";
import { useRingScene } from "./useRingScene";

/* Marca de impresor: dos anillos cruzados, familia visual de AmbientRing. */
const RINGS: RingSpec = {
  fov: 40,
  distance: 3,
  rings: [
    {
      radius: 0.86,
      tube: 0.026,
      opacity: 0.6,
      tilt: 1.1,
      roll: 0.3,
      speed: 0.16,
    },
    {
      radius: 0.6,
      tube: 0.018,
      opacity: 0.5,
      tilt: 0.9,
      roll: -0.7,
      speed: -0.22,
    },
  ],
};

export function EndMark() {
  const host = useRingScene(RINGS);
  return (
    <div
      ref={host}
      aria-hidden="true"
      className="pointer-events-none mx-auto mt-xl size-xl select-none"
    />
  );
}
