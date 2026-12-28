import * as THREE from "three";

/**
 * Anillos de buril: el adorno de la portada (AmbientRing) y la marca de fin
 * de post (EndMark) comparten esta escena. Toros finos que giran despacio; la
 * parte que se aleja se disuelve en el papel. Se dibuja sólo cuando está a la
 * vista y con la pestaña activa.
 */

export type RingSpec = {
  /** Distancia de cámara y campo de visión. */
  distance: number;
  fov: number;
  rings: readonly {
    radius: number;
    tube: number;
    opacity: number;
    tilt: number;
    roll: number;
    /** Radianes por segundo. */
    speed: number;
  }[];
  /** Inclinación máxima que sigue al puntero, en radianes. */
  follow?: number;
};

export function createRingScene(root: HTMLElement, spec: RingSpec) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  root.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(spec.fov, 1, 0.1, 100);
  camera.position.z = spec.distance;
  const reach = Math.max(...spec.rings.map((ring) => ring.radius));
  const fog = new THREE.Fog(
    0,
    spec.distance - reach * 0.7,
    spec.distance + reach * 1.15,
  );
  scene.fog = fog;

  const rings = spec.rings.map((ring) => {
    const geometry = new THREE.TorusGeometry(ring.radius, ring.tube, 12, 128);
    const material = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: ring.opacity,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    return { ...ring, geometry, material, mesh, spin: 0 };
  });

  let frame = 0;
  let last = 0;
  let visible = false;
  let pointerX = 0;
  let pointerY = 0;
  let leanX = 0;
  let leanY = 0;

  function draw(dt: number) {
    const ease = 1 - Math.exp(-0.8 * dt);
    leanX += (pointerY * (spec.follow ?? 0) - leanX) * ease;
    leanY += (pointerX * (spec.follow ?? 0) - leanY) * ease;
    for (const ring of rings) {
      ring.spin += ring.speed * dt;
      ring.mesh.rotation.set(ring.tilt + leanX, ring.spin, ring.roll + leanY);
    }
    renderer.render(scene, camera);
  }

  function loop(time: number) {
    draw(last ? Math.min((time - last) / 1000, 0.05) : 0);
    last = time;
    frame = requestAnimationFrame(loop);
  }

  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden) frame = requestAnimationFrame(loop);
  }

  function palette() {
    const style = getComputedStyle(document.documentElement);
    const ink = style.getPropertyValue("--ink").trim();
    const paper = style.getPropertyValue("--paper").trim();
    if (!ink || !paper) return;
    rings.forEach((ring) => ring.material.color.set(ink));
    fog.color.set(paper);
  }

  function resize() {
    const { width, height } = root.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    draw(0);
  }

  function onPointer(event: PointerEvent) {
    pointerX = event.clientX / window.innerWidth - 0.5;
    pointerY = event.clientY / window.innerHeight - 0.5;
  }

  const theme = new MutationObserver(() => {
    palette();
    draw(0);
  });
  theme.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  const sizer = new ResizeObserver(resize);
  sizer.observe(root);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  view.observe(root);
  document.addEventListener("visibilitychange", sync);
  if (spec.follow) {
    window.addEventListener("pointermove", onPointer, { passive: true });
  }

  palette();
  resize();

  return function dispose() {
    cancelAnimationFrame(frame);
    theme.disconnect();
    sizer.disconnect();
    view.disconnect();
    document.removeEventListener("visibilitychange", sync);
    window.removeEventListener("pointermove", onPointer);
    for (const ring of rings) {
      ring.geometry.dispose();
      ring.material.dispose();
    }
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  };
}
