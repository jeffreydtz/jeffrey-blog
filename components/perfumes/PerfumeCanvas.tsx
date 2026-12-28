"use client";

import { useEffect, useRef, type PointerEvent } from "react";
import type { PerfumeId } from "@/lib/perfumes-data";
import type { PerfumeSceneHandle } from "./PerfumeScene";
import styles from "./PerfumeShelf.module.css";

const DRAG_PX = 6;

/**
 * Lienzo WebGL del estante. Se carga con next/dynamic({ ssr: false }) desde
 * PerfumeShelf; Three.js entra recién cuando el host se acerca al viewport.
 * Los gestos viven en el escenario (fuera de aria-hidden); el canvas es
 * decorativo y la selección se anuncia desde el texto del estante.
 */
export function PerfumeCanvas({
  ids,
  selected,
  onSelect,
  onFailure,
}: {
  ids: readonly PerfumeId[];
  selected: number;
  onSelect: (index: number) => void;
  onFailure: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<PerfumeSceneHandle | null>(null);
  const selectedRef = useRef(selected);
  const selectRef = useRef(onSelect);
  const failRef = useRef(onFailure);
  const idsRef = useRef(ids);
  const drag = useRef<{
    id: number;
    x: number;
    moved: boolean;
    lastX: number;
    lastTime: number;
    velocity: number;
  } | null>(null);
  const wheel = useRef(0);
  selectedRef.current = selected;
  selectRef.current = onSelect;
  failRef.current = onFailure;

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void import("./PerfumeScene")
          .then(({ createPerfumeScene }) => {
            if (cancelled || !host.current) return;
            scene.current = createPerfumeScene(
              host.current,
              idsRef.current,
              selectedRef.current,
              () => failRef.current(),
            );
            scene.current.setIndex(selectedRef.current);
          })
          .catch(() => {
            if (!cancelled) failRef.current();
          });
      },
      { rootMargin: "200px" },
    );
    observer.observe(container);
    return () => {
      cancelled = true;
      observer.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    if (!drag.current?.moved) scene.current?.setIndex(selected);
  }, [selected]);

  // Rueda horizontal / trackpad: un paso por gesto, sin secuestrar el scroll vertical.
  useEffect(() => {
    const container = host.current?.parentElement;
    if (!container) return;
    let cooldown = 0;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      if (performance.now() < cooldown) return;
      wheel.current += event.deltaX;
      if (Math.abs(wheel.current) < 40) return;
      const step = wheel.current > 0 ? 1 : -1;
      wheel.current = 0;
      cooldown = performance.now() + 260;
      const next = Math.min(
        idsRef.current.length - 1,
        Math.max(0, selectedRef.current + step),
      );
      if (next !== selectedRef.current) selectRef.current(next);
    };
    container.addEventListener("wheel", onWheel, { passive: false });
    return () => container.removeEventListener("wheel", onWheel);
  }, []);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      moved: false,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state && event.pointerType === "mouse") {
      // Con mouse, el frasco elegido gira hacia el puntero para mirarlo.
      const rect = event.currentTarget.getBoundingClientRect();
      scene.current?.look(((event.clientX - rect.left) / rect.width) * 2 - 1);
      return;
    }
    if (!state || state.id !== event.pointerId) return;
    const delta = event.clientX - state.x;
    if (!state.moved && Math.abs(delta) > DRAG_PX) {
      state.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.grabbing = "true";
      scene.current?.look(null);
      scene.current?.beginDrag();
    }
    if (!state.moved) return;
    const elapsed = event.timeStamp - state.lastTime;
    if (elapsed > 0) {
      const instant = (event.clientX - state.lastX) / elapsed;
      state.velocity = state.velocity * 0.6 + instant * 0.4;
      state.lastX = event.clientX;
      state.lastTime = event.timeStamp;
    }
    const nearest = scene.current?.dragBy(delta);
    if (nearest !== undefined && nearest !== selectedRef.current) {
      selectRef.current(nearest);
    }
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.removeAttribute("data-grabbing");
    const count = idsRef.current.length;
    if (state.moved) {
      const stale = event.timeStamp - state.lastTime > 90;
      const rest = scene.current?.endDrag(stale ? 0 : state.velocity);
      if (rest !== undefined && rest !== selectedRef.current) {
        selectRef.current(rest);
      }
      return;
    }
    if (event.type === "pointercancel") return;
    // Toque: elige el frasco tocado; en los bordes, avanza o retrocede.
    const rect = event.currentTarget.getBoundingClientRect();
    const hit = scene.current?.pick(event.clientX, event.clientY, rect);
    if (hit !== null && hit !== undefined) {
      if (hit !== selectedRef.current) selectRef.current(hit);
      return;
    }
    const u = (event.clientX - rect.left) / rect.width;
    const step = u < 0.3 ? -1 : u > 0.7 ? 1 : 0;
    const next = Math.min(count - 1, Math.max(0, selectedRef.current + step));
    if (next !== selectedRef.current) selectRef.current(next);
  }

  return (
    <div
      className={styles.canvas}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerLeave={() => scene.current?.look(null)}
    >
      <div ref={host} aria-hidden="true" className={styles.scene} />
    </div>
  );
}
