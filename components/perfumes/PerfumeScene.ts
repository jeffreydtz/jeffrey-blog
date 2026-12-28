import * as THREE from "three";
import type { PerfumeId } from "@/lib/perfumes-data";
import { createStudioEnvironment } from "../three/studio";
import { FONTS, type BottleKit } from "./bottle-kit";
import { buildBottle } from "./bottles";

/**
 * Estante 3D de /perfumes: una fila de frascos procedurales que se recorre
 * como carrusel. Mismo contrato que TurntableScene: factory + handle, paleta
 * tomada de los tokens CSS, render pausado fuera de pantalla o con la pestaña
 * oculta, y sin animación continua bajo prefers-reduced-motion.
 *
 * El frasco elegido se arma primero; el resto entra de a uno en los ratos
 * libres del navegador, del más cercano al más lejano.
 */

const MAX_SPACING = 2.3;
const MIN_SPACING = 1.9;
const FOV = 30;
const LOOK_Y = 1.16;
const VIEW_HEIGHT = 2.85;
const MIN_VIEW_WIDTH = 2.7;
const MAX_PIXEL_RATIO = 1.75;

export type PerfumeSceneHandle = {
  /** Lleva el estante al índice (animado, salvo reduced-motion). */
  setIndex: (index: number) => void;
  beginDrag: () => void;
  /** Desplazamiento acumulado en px desde beginDrag; devuelve el más cercano. */
  dragBy: (deltaPx: number) => number;
  /** Gira el frasco elegido hacia el puntero (−1 a 1), o null para soltarlo. */
  look: (u: number | null) => void;
  /** Suelta con velocidad (px/ms) y devuelve el índice donde descansa. */
  endDrag: (velocity: number) => number;
  /** Índice del frasco bajo el puntero, o null. */
  pick: (clientX: number, clientY: number, rect: DOMRect) => number | null;
  dispose: () => void;
};

const noop: PerfumeSceneHandle = {
  setIndex: () => {},
  beginDrag: () => {},
  dragBy: () => 0,
  look: () => {},
  endDrag: () => 0,
  pick: () => null,
  dispose: () => {},
};

/** Ancho y fondo de lo que apoya en el estante (el pie, no las asas). */
function footprint(bottle: THREE.Object3D) {
  bottle.updateMatrixWorld(true);
  const point = new THREE.Vector3();
  const reach = new THREE.Vector2(0.2, 0.2);
  bottle.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const position = node.geometry.attributes.position;
    for (let i = 0; i < position.count; i += 1) {
      point.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld);
      if (point.y > 0.3) continue;
      reach.x = Math.max(reach.x, Math.abs(point.x));
      reach.y = Math.max(reach.y, Math.abs(point.z));
    }
  });
  return reach.multiplyScalar(2);
}

export function createPerfumeScene(
  host: HTMLDivElement,
  ids: readonly PerfumeId[],
  initial: number,
  onFailure: () => void,
): PerfumeSceneHandle {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures: THREE.Texture[] = [];
  const painters: (() => void)[] = [];
  const removers: (() => void)[] = [];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let renderer: THREE.WebGLRenderer | undefined;
  let environment: THREE.WebGLRenderTarget | undefined;
  let frame = 0;
  let disposed = false;
  let visible = false;
  let lastTime = 0;
  let clock = 0;

  const last = ids.length - 1;
  let position = THREE.MathUtils.clamp(initial, 0, last);
  let target = position;
  let dragging = false;
  let dragOrigin = position;
  let unitsPerPx = 0.01;
  let spacing = MAX_SPACING;
  let gaze: number | null = null;
  let gazeWeight = 0;
  let gazeYaw = 0;
  let idle = 0;

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    window.clearTimeout(idle);
    removers.forEach((remove) => remove());
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    environment?.dispose();
    scene.clear();
    renderer?.dispose();
    renderer?.forceContextLoss();
    renderer?.domElement.remove();
  }

  function fail() {
    dispose();
    onFailure();
  }

  function draw() {
    if (disposed || !renderer) return;
    try {
      renderer.render(scene, camera);
    } catch {
      fail();
    }
  }

  function tokens() {
    const style = getComputedStyle(document.documentElement);
    const color = (name: string) => style.getPropertyValue(name).trim();
    return {
      paper: color("--paper"),
      paperRaised: color("--paper-raised"),
      ink: color("--ink"),
      hairline: color("--hairline"),
      display: color("--font-display") || color("--font-fraunces") || "serif",
      dark: document.documentElement.classList.contains("dark"),
    };
  }

  const kit: BottleKit = {
    geo: (geometry) => {
      geometries.add(geometry);
      return geometry;
    },
    mat: (material) => {
      materials.add(material);
      return material;
    },
    tex: (width, height, paint) => {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      const repaint = () => {
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, width, height);
        paint(ctx, width, height, {
          ...FONTS,
          serif: `${tokens().display}, "Times New Roman", serif`,
        });
        texture.needsUpdate = true;
      };
      repaint();
      painters.push(repaint);
      textures.push(texture);
      return texture;
    },
    keep: (texture) => {
      textures.push(texture);
      return texture;
    },
  };

  try {
    // Sin WebGL2 no hay escena: se avisa al host sin el error de consola de Three.
    if (!document.createElement("canvas").getContext("webgl2")) {
      throw new Error("WebGL unavailable");
    }
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_PIXEL_RATIO));
    // Media resolución para lo que se ve a través del vidrio: no se nota.
    renderer.transmissionResolutionScale = 0.6;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.insertBefore(renderer.domElement, host.firstChild);

    // Reflejos de estudio para vidrio y metal (sin HDRI externo).
    environment = createStudioEnvironment(renderer);
    scene.environment = environment.texture;

    const ambient = new THREE.AmbientLight(0xffffff, 0.2);
    const key = new THREE.DirectionalLight(0xffffff, 1);
    key.position.set(-3, 5, 6);
    scene.add(ambient, key);

    // Estante: una tabla de papel con filo de hairline.
    // toneMapped: false → la tabla sale exactamente con el color del token.
    const boardMat = kit.mat(
      new THREE.MeshBasicMaterial({ toneMapped: false }),
    );
    const edgeMat = kit.mat(new THREE.MeshBasicMaterial({ toneMapped: false }));
    const board = new THREE.Mesh(
      kit.geo(new THREE.BoxGeometry(80, 0.05, 1.9)),
      boardMat,
    );
    board.position.set(0, -0.026, -0.35);
    const edge = new THREE.Mesh(
      kit.geo(new THREE.BoxGeometry(80, 0.05, 0.012)),
      edgeMat,
    );
    edge.position.set(0, -0.026, 0.606);
    scene.add(board, edge);

    const shadowTexture = kit.tex(128, 128, (ctx, w, h) => {
      const fade = ctx.createRadialGradient(
        w / 2,
        h / 2,
        0,
        w / 2,
        h / 2,
        w / 2,
      );
      fade.addColorStop(0, "rgba(255,255,255,0.9)");
      fade.addColorStop(0.55, "rgba(255,255,255,0.35)");
      fade.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, w, h);
    });
    const shadowMat = kit.mat(
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
      }),
    );
    const shadowGeo = kit.geo(new THREE.PlaneGeometry(1, 1));

    type Slot = { slot: THREE.Group; bottle: THREE.Group | null };
    const slots: Slot[] = ids.map(() => {
      const slot = new THREE.Group();
      scene.add(slot);
      return { slot, bottle: null };
    });

    function build(index: number) {
      const entry = slots[index];
      if (!entry || entry.bottle) return;
      const bottle = buildBottle(ids[index], kit);
      // Sombra a medida: contacto apretado al pie y penumbra corrida a la luz.
      const foot = footprint(bottle);
      for (const [w, d, x, z] of [
        [foot.x * 1.28, foot.y * 1.5, 0, 0.02],
        [foot.x * 2.1, foot.y * 2.3, foot.x * 0.16, -0.04],
      ]) {
        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.set(x, 0.004, z);
        shadow.scale.set(w, d, 1);
        shadow.renderOrder = -1;
        entry.slot.add(shadow);
      }
      entry.slot.add(bottle);
      entry.bottle = bottle;
    }

    /** Arma el siguiente frasco pendiente más cercano al elegido. */
    function buildNext() {
      if (disposed) return;
      const pending = ids
        .map((_, index) => index)
        .filter((index) => !slots[index].bottle)
        .sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
      if (!pending.length) return;
      try {
        build(pending[0]);
      } catch {
        fail();
        return;
      }
      layout();
      // Con animación en curso el próximo frame ya lo dibuja.
      if (motion.matches || !visible) draw();
      if (pending.length > 1) idle = window.setTimeout(buildNext, 60);
    }

    function palette() {
      const t = tokens();
      renderer?.setClearColor(t.paper || t.paperRaised, 1);
      boardMat.color.set(t.paperRaised);
      edgeMat.color.set(t.hairline);
      shadowMat.color.set(t.dark ? "#120e0a" : t.ink);
      shadowMat.opacity = t.dark ? 0.5 : 0.24;
      // En pergamino nocturno los frascos negros necesitan más reflejo.
      scene.environmentIntensity = t.dark ? 1.12 : 1;
    }

    function layout() {
      const still = motion.matches;
      slots.forEach(({ slot, bottle }, index) => {
        const offset = index - position;
        const distance = Math.abs(offset);
        slot.visible = distance < 4.2;
        if (!slot.visible || !bottle) return;
        const near = Math.min(distance, 1);
        slot.position.set(offset * spacing, 0, -Math.min(distance, 3) * 0.6);
        slot.scale.setScalar(1 - Math.min(distance, 2) * 0.09);
        // El frasco elegido se mece; los vecinos giran apenas hacia el centro.
        const drift = still ? -0.17 : Math.sin(clock * 0.5) * 0.36 - 0.06;
        const sway = THREE.MathUtils.lerp(drift, gazeYaw, gazeWeight);
        bottle.rotation.y =
          sway * (1 - near) +
          THREE.MathUtils.clamp(-offset, -1, 1) * 0.34 * near;
      });
    }

    function resize() {
      if (disposed || !renderer) return;
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      camera.aspect = width / height;
      // En pantallas angostas se aleja la cámara para no cortar el frasco activo.
      const viewHeight = Math.max(VIEW_HEIGHT, MIN_VIEW_WIDTH / camera.aspect);
      spacing = THREE.MathUtils.clamp(
        viewHeight * camera.aspect * 0.6,
        MIN_SPACING,
        MAX_SPACING,
      );
      const distance =
        viewHeight / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
      camera.position.set(0, LOOK_Y + distance * 0.115, distance);
      camera.lookAt(0, LOOK_Y, 0);
      camera.updateProjectionMatrix();
      unitsPerPx = viewHeight / height;
      renderer.setSize(width, height, false);
      layout();
      draw();
    }

    function settled() {
      return !dragging && Math.abs(target - position) < 0.0005;
    }

    function loop(time: number) {
      if (disposed) return;
      if (!visible || document.hidden) {
        lastTime = 0;
        return;
      }
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      const still = motion.matches;
      if (!dragging) {
        if (still) position = target;
        else position += (target - position) * (1 - Math.exp(-9 * dt));
        if (Math.abs(target - position) < 0.0005) position = target;
      }
      if (!still) {
        clock += dt;
        const ease = 1 - Math.exp(-5 * dt);
        gazeWeight += ((gaze === null ? 0 : 1) - gazeWeight) * ease;
        if (gaze !== null) gazeYaw += (gaze * 0.62 - gazeYaw) * ease;
      }
      layout();
      draw();
      // Sin movimiento continuo no hace falta seguir pidiendo frames.
      if (still && settled()) {
        lastTime = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
    }

    function syncLoop() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (disposed) return;
      if (motion.matches && !dragging) position = target;
      layout();
      draw();
      if (visible && !document.hidden) frame = requestAnimationFrame(loop);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handle: PerfumeSceneHandle = {
      setIndex(index) {
        if (disposed) return;
        target = THREE.MathUtils.clamp(Math.round(index), 0, last);
        if (!dragging) syncLoop();
      },
      beginDrag() {
        if (disposed) return;
        dragging = true;
        dragOrigin = position;
        syncLoop();
      },
      dragBy(deltaPx) {
        if (disposed) return 0;
        position = THREE.MathUtils.clamp(
          dragOrigin - (deltaPx * unitsPerPx) / spacing,
          -0.35,
          last + 0.35,
        );
        if (motion.matches || !visible) {
          layout();
          draw();
        }
        return THREE.MathUtils.clamp(Math.round(position), 0, last);
      },
      look(u) {
        gaze = u === null ? null : THREE.MathUtils.clamp(u, -1, 1);
      },
      endDrag(velocity) {
        if (disposed) return 0;
        dragging = false;
        const throwTo = position - (velocity * 140 * unitsPerPx) / spacing;
        const nearest = Math.round(position);
        target = THREE.MathUtils.clamp(
          Math.round(THREE.MathUtils.clamp(throwTo, nearest - 1, nearest + 1)),
          0,
          last,
        );
        syncLoop();
        return target;
      },
      pick(clientX, clientY, rect) {
        if (disposed) return null;
        pointer.set(
          ((clientX - rect.left) / rect.width) * 2 - 1,
          -((clientY - rect.top) / rect.height) * 2 + 1,
        );
        camera.updateMatrixWorld();
        raycaster.setFromCamera(pointer, camera);
        let best: number | null = null;
        let bestDistance = Number.POSITIVE_INFINITY;
        slots.forEach(({ slot, bottle }, index) => {
          if (!slot.visible || !bottle) return;
          const hit = raycaster.intersectObject(bottle, true)[0];
          if (hit && hit.distance < bestDistance) {
            bestDistance = hit.distance;
            best = index;
          }
        });
        return best;
      },
      dispose,
    };

    const lost = () => fail();
    const onMotion = () => syncLoop();
    const onVisibility = () => syncLoop();
    const view = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0.05 },
    );
    view.observe(host);
    removers.push(() => view.disconnect());

    const paletteWatch = new MutationObserver(() => {
      palette();
      draw();
    });
    paletteWatch.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style"],
    });
    removers.push(() => paletteWatch.disconnect());

    const resizer = new ResizeObserver(resize);
    resizer.observe(host);
    removers.push(() => resizer.disconnect());

    renderer.domElement.addEventListener("webglcontextlost", lost);
    motion.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVisibility);
    removers.push(() => {
      renderer?.domElement.removeEventListener("webglcontextlost", lost);
      motion.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVisibility);
    });

    // Si las webfonts todavía viajan, las etiquetas se repintan al llegar.
    if (document.fonts && document.fonts.status !== "loaded") {
      void document.fonts.ready.then(() => {
        if (disposed) return;
        painters.forEach((repaint) => repaint());
        draw();
      });
    }

    build(target);
    palette();
    resize();
    syncLoop();
    idle = window.setTimeout(buildNext, 60);
    return handle;
  } catch {
    fail();
    return noop;
  }
}
