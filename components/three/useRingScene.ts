"use client";

import { useEffect, useRef } from "react";
import type { RingSpec } from "./ringScene";

/**
 * Monta la escena de anillos en un host decorativo. Three.js se carga aparte
 * y nunca con prefers-reduced-motion; sin WebGL el host queda vacío.
 * `spec` debe ser una constante de módulo.
 */
export function useRingScene(spec: RingSpec) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let dispose: (() => void) | undefined;
    let generation = 0;

    function sync() {
      const current = ++generation;
      dispose?.();
      dispose = undefined;
      // Oculto por CSS (pantalla angosta): no vale la pena bajar Three.js.
      if (motion.matches || !host.current?.offsetWidth) return;
      void import("./ringScene")
        .then(({ createRingScene }) => {
          if (current !== generation || !host.current) return;
          dispose = createRingScene(host.current, spec);
        })
        // Adorno: si WebGL no está disponible, no hay nada que avisar.
        .catch(() => {});
    }

    sync();
    motion.addEventListener("change", sync);
    return () => {
      generation += 1;
      motion.removeEventListener("change", sync);
      dispose?.();
    };
  }, [spec]);

  return host;
}
