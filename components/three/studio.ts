import * as THREE from "three";

/**
 * Estudio de producto compartido por /perfumes y /vinyl: un cuarto en
 * penumbra con cajas de luz (dos tiras verticales, un cenital y un relleno
 * frontal). Prefiltrado como entorno, da los reflejos largos y verticales que
 * dibujan el volumen del vidrio, el metal y el negro brillante. Sin HDRI.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  function panel(
    geometry: THREE.BufferGeometry,
    level: number,
    position: readonly [number, number, number],
    tint = 0xffffff,
    side: THREE.Side = THREE.DoubleSide,
  ) {
    const material = new THREE.MeshBasicMaterial({ color: tint, side });
    material.color.multiplyScalar(level);
    geometries.push(geometry);
    materials.push(material);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
  }

  const wall = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
  wall.color.setRGB(0.2, 0.195, 0.19);
  const room = new THREE.BoxGeometry(12, 12, 12);
  geometries.push(room);
  materials.push(wall);
  studio.add(new THREE.Mesh(room, wall));

  // Tira principal a la izquierda, contraluz fino a la derecha.
  panel(new THREE.PlaneGeometry(1.7, 8), 9, [-5.2, 0.8, 0.5]);
  panel(new THREE.PlaneGeometry(0.7, 8), 7, [5.2, 0.8, -0.2]);
  panel(new THREE.PlaneGeometry(1.4, 6), 3.2, [3.6, 0.6, -4.2]);
  // Cenital y relleno frontal tenue; el piso rebota el papel del estante.
  panel(new THREE.PlaneGeometry(6, 4), 5, [0, 5.4, 0.6]);
  panel(new THREE.PlaneGeometry(5, 3), 1.15, [0.8, 1.6, 5.6]);
  panel(new THREE.PlaneGeometry(11, 11), 0.62, [0, -5.6, 0], 0xf3e7d2);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(studio, 0.012);
  pmrem.dispose();
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  return target;
}
