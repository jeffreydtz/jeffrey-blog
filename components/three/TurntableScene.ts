import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { VinylRecord } from "@/lib/vinyl-data";
import { createStudioEnvironment } from "./studio";

/**
 * Tocadiscos procedural (v2): plinto de cantos redondos, plato torneado con
 * puntos de estrobo, vinilo con surcos y reflejo en abanico, y brazo tubular
 * con contrapeso, cápsula y apoyo. Luz de estudio y sombra real.
 *
 * TODO(later): sustituir plinto + brazo por un GLB de Astra/Blender. Conservar
 * este factory (`setRecord`, setPlaying, dispose, paleta CSS, spin/reduced-motion)
 * para que el host React no cambie. El vinilo puede seguir siendo procedural
 * (surcos + sello) encima del mesh importado.
 */

const ARM_REST_Y = 0.42;
const ARM_PLAY_Y = -0.9;
const ARM_REST_X = -0.18;
const ARM_PLAY_X = -0.04;
const ARM_PIVOT_X = 1.22;
const ARM_PIVOT_Y = 0.28;
const ARM_PIVOT_Z = -0.72;
const ARM_REACH = 1.48;
const PLATTER_X = -0.52;
const PLATTER_Z = 0.08;
const VINYL_RADIUS = 1.05;

export type TurntableHandle = {
  setRecord: (record: VinylRecord) => void;
  setPlaying: (playing: boolean) => void;
  beginDrag: () => void;
  dragTo: (clientX: number, clientY: number, rect: DOMRect) => boolean;
  endDrag: () => boolean;
  dispose: () => void;
};

export function createTurntableScene(
  host: HTMLDivElement,
  initial: VinylRecord,
  onFailure: () => void,
) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const removers: (() => void)[] = [];
  let renderer: THREE.WebGLRenderer | undefined;
  let frame = 0;
  let disposed = false;
  let visible = false;
  let lastTime = 0;
  let coverGeneration = 0;
  let coverTexture: THREE.Texture | null = null;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const recordGroup = new THREE.Group();
  const armGroup = new THREE.Group();
  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");

  let environment: THREE.WebGLRenderTarget | undefined;

  const plinthMat = new THREE.MeshStandardMaterial({ roughness: 0.42 });
  const plateMat = new THREE.MeshStandardMaterial({ roughness: 0.62 });
  const platterMat = new THREE.MeshStandardMaterial({
    roughness: 0.26,
    metalness: 1,
  });
  const strobeMat = new THREE.MeshStandardMaterial({
    roughness: 0.3,
    metalness: 0.9,
  });
  const rubberMat = new THREE.MeshStandardMaterial({ roughness: 0.92 });
  const vinylSideMat = new THREE.MeshStandardMaterial({ roughness: 0.3 });
  const vinylTopMat = new THREE.MeshPhysicalMaterial({
    roughness: 0.34,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
  });
  const armMat = new THREE.MeshStandardMaterial({
    roughness: 0.2,
    metalness: 1,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    roughness: 0.38,
    metalness: 0.4,
  });
  const labelMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const sheenMat = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const shadowMat = new THREE.ShadowMaterial();
  materials.push(
    plinthMat,
    plateMat,
    platterMat,
    strobeMat,
    rubberMat,
    vinylSideMat,
    vinylTopMat,
    armMat,
    darkMat,
    labelMat,
    sheenMat,
    shadowMat,
  );

  const grooveCanvas = document.createElement("canvas");
  grooveCanvas.width = 1024;
  grooveCanvas.height = 1024;
  const grooveTexture = new THREE.CanvasTexture(grooveCanvas);
  grooveTexture.colorSpace = THREE.SRGBColorSpace;
  grooveTexture.anisotropy = 4;
  textures.push(grooveTexture);
  vinylTopMat.map = grooveTexture;

  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 512;
  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  textures.push(labelTexture);
  labelMat.map = labelTexture;

  /** Textura pintada una sola vez, independiente del tema. */
  function painted(
    width: number,
    height: number,
    paint: (ctx: CanvasRenderingContext2D) => void,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (ctx) paint(ctx);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    textures.push(texture);
    return texture;
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    removers.forEach((remove) => remove());
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    textures.forEach((texture) => texture.dispose());
    coverTexture?.dispose();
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

  function mesh(
    geometry: THREE.BufferGeometry,
    material: THREE.Material | THREE.Material[],
  ) {
    geometries.push(geometry);
    const item = new THREE.Mesh(geometry, material);
    item.castShadow = true;
    item.receiveShadow = true;
    return item;
  }

  function box(
    w: number,
    h: number,
    d: number,
    radius: number,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const item = mesh(new RoundedBoxGeometry(w, h, d, 4, radius), material);
    item.position.set(x, y, z);
    return item;
  }

  /** Pieza torneada: perfil (radio, altura), de abajo hacia arriba. */
  function turned(
    profile: readonly (readonly [number, number])[],
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    // Puntos dobles en cada quiebre: el torno no suaviza los cantos.
    const points = profile.flatMap(([r, h], i) => {
      const point = new THREE.Vector2(r, h);
      const next = profile[i + 1];
      if (!i || !next) return [point];
      const before = profile[i - 1];
      const nudge = ([a, b]: readonly [number, number]) =>
        point.clone().lerp(new THREE.Vector2(a, b), 0.02);
      return [nudge(before), nudge(next)];
    });
    const item = mesh(new THREE.LatheGeometry(points, 96), material);
    item.position.set(x, y, z);
    return item;
  }

  function cylinder(
    rTop: number,
    rBottom: number,
    h: number,
    material: THREE.Material | THREE.Material[],
    segments = 48,
  ) {
    return mesh(
      new THREE.CylinderGeometry(rTop, rBottom, h, segments),
      material,
    );
  }

  function tokens() {
    const style = getComputedStyle(document.documentElement);
    const color = (name: string) => style.getPropertyValue(name).trim();
    return {
      paper: color("--paper"),
      paperRaised: color("--paper-raised"),
      ink: color("--ink"),
      inkSecondary: color("--ink-secondary"),
      inkMuted: color("--ink-muted"),
      vinyl: color("--vinyl-black"),
      metal: color("--turntable-metal"),
      dark: document.documentElement.classList.contains("dark"),
      bodyFont: style.getPropertyValue("--font-body").trim() || "serif",
      displayFont: style.getPropertyValue("--font-display").trim() || "serif",
      period: parseFloat(style.getPropertyValue("--vinyl-period")) || 5,
    };
  }

  let spinPeriod = 5;

  function paintGrooves() {
    const { vinyl } = tokens();
    const ctx = grooveCanvas.getContext("2d");
    if (!ctx) return;
    const size = grooveCanvas.width;
    const cx = size / 2;
    const cy = size / 2;
    ctx.fillStyle = vinyl;
    ctx.fillRect(0, 0, size, size);
    // Surcos con densidad irregular y silencios lisos entre canciones.
    const gaps = [212, 268, 337, 381, 446];
    const first = 176;
    const lastRadius = size / 2 - 16;
    ctx.lineWidth = 1;
    for (let radius = first; radius < lastRadius; radius += 2) {
      if (gaps.some((gap) => Math.abs(gap - radius) < 4)) continue;
      const wave =
        0.5 + 0.5 * Math.sin(radius * 0.61) * Math.sin(radius * 0.13);
      ctx.strokeStyle = `rgba(255,248,236,${(0.035 + wave * 0.075).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    grooveTexture.needsUpdate = true;
  }

  function wrapTitle(
    ctx: CanvasRenderingContext2D,
    value: string,
    font: string,
    maxWidth: number,
    size: number,
  ) {
    ctx.font = `${size}px ${font}`;
    const lines: string[] = [];
    let line = "";
    for (const word of value.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  }

  function paintTypography(record: VinylRecord) {
    const { paper, ink, inkMuted, displayFont, bodyFont } = tokens();
    const ctx = labelCanvas.getContext("2d");
    if (!ctx) return;
    const size = labelCanvas.width;
    ctx.fillStyle = paper;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let titleSize = 42;
    let lines = wrapTitle(
      ctx,
      record.title,
      displayFont,
      size * 0.7,
      titleSize,
    );
    while (lines.length > 3 && titleSize > 26) {
      titleSize -= 2;
      lines = wrapTitle(ctx, record.title, displayFont, size * 0.7, titleSize);
    }
    const start = size * 0.42 - ((lines.length - 1) * titleSize) / 1.6;
    lines.forEach((line, row) => {
      ctx.fillText(line, size / 2, start + row * titleSize * 1.15, size * 0.78);
    });
    ctx.fillStyle = inkMuted;
    ctx.font = `28px ${bodyFont}`;
    ctx.fillText(record.artist, size / 2, size * 0.7, size * 0.72);
    labelTexture.needsUpdate = true;
    labelMat.map = labelTexture;
    labelMat.needsUpdate = true;
  }

  function setLabelMap(map: THREE.Texture) {
    labelMat.map = map;
    labelMat.needsUpdate = true;
  }

  function palette() {
    const t = tokens();
    // El mueble es siempre más oscuro que su chapa; en pergamino nocturno la
    // tinta es hueso, así que ahí el plinto sale del papel.
    plinthMat.color.set(t.dark ? t.paper : t.inkSecondary);
    if (t.dark) plinthMat.color.multiplyScalar(0.55);
    plateMat.color.set(t.paperRaised);
    if (t.dark) plateMat.color.multiplyScalar(1.5);
    platterMat.color.set(t.metal);
    strobeMat.color.set(t.metal);
    armMat.color.set(t.metal);
    rubberMat.color.set(t.vinyl);
    vinylSideMat.color.set(t.vinyl);
    darkMat.color.set(t.vinyl);
    shadowMat.opacity = t.dark ? 0.42 : 0.2;
    spinPeriod = t.period;
    paintGrooves();
  }

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setClearColor(0, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.insertBefore(renderer.domElement, host.firstChild);

    environment = createStudioEnvironment(renderer);
    scene.environment = environment.texture;
    scene.environmentIntensity = 0.75;
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(-3.2, 6.2, 2.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 5;
    key.shadow.normalBias = 0.02;
    key.shadow.camera.left = -3;
    key.shadow.camera.right = 3;
    key.shadow.camera.top = 2.6;
    key.shadow.camera.bottom = -2.6;
    key.shadow.camera.far = 14;
    scene.add(key);

    const deck = new THREE.Group();
    deck.add(box(3.7, 0.22, 2.55, 0.05, plinthMat, 0, -0.02, 0));
    deck.add(box(3.46, 0.05, 2.31, 0.02, plateMat, 0, 0.09, 0));
    for (const [x, z] of [
      [-1.5, -0.95],
      [1.5, -0.95],
      [-1.5, 0.95],
      [1.5, 0.95],
    ] as const) {
      deck.add(
        turned(
          [
            [0, 0],
            [0.13, 0],
            [0.15, 0.03],
            [0.12, 0.07],
            [0, 0.07],
          ],
          darkMat,
          x,
          -0.19,
          z,
        ),
      );
    }
    const floor = mesh(new THREE.PlaneGeometry(9, 7), shadowMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.19;
    floor.castShadow = false;
    scene.add(floor);

    // Plato torneado: falda con puntos de estrobo y goma encima.
    const dots = painted(1024, 32, (ctx) => {
      ctx.fillStyle = "#6f6a62";
      ctx.fillRect(0, 0, 1024, 32);
      ctx.fillStyle = "#ffffff";
      for (let i = 0; i < 64; i += 1) ctx.fillRect(i * 16 + 3, 8, 9, 16);
    });
    dots.wrapS = THREE.RepeatWrapping;
    dots.repeat.set(3, 1);
    strobeMat.map = dots;
    deck.add(
      turned(
        [
          [1.02, 0],
          [1.12, 0.008],
          [1.14, 0.02],
          [1.14, 0.055],
          [1.125, 0.072],
          [0, 0.074],
        ],
        platterMat,
        PLATTER_X,
        0.112,
        PLATTER_Z,
      ),
    );
    const strobe = mesh(
      new THREE.CylinderGeometry(1.142, 1.142, 0.03, 96, 1, true),
      strobeMat,
    );
    strobe.position.set(PLATTER_X, 0.15, PLATTER_Z);
    const slip = cylinder(1.09, 1.09, 0.012, rubberMat, 96);
    slip.position.set(PLATTER_X, 0.188, PLATTER_Z);

    // Vinilo: canto levantado, cara con surcos y zona muerta lisa.
    const vinyl = turned(
      [
        [0, -0.012],
        [1.035, -0.012],
        [VINYL_RADIUS, -0.004],
        [VINYL_RADIUS, 0.01],
        [1.035, 0.017],
        [1.02, 0.0145],
      ],
      vinylSideMat,
    );
    const faceDisc = mesh(new THREE.CircleGeometry(1.03, 128), vinylTopMat);
    faceDisc.rotation.x = -Math.PI / 2;
    faceDisc.position.y = 0.0155;
    const label = mesh(new THREE.CircleGeometry(0.34, 64), labelMat);
    label.rotation.x = -Math.PI / 2;
    label.position.y = 0.0185;
    recordGroup.add(vinyl, faceDisc, label);
    recordGroup.position.set(PLATTER_X, 0.206, PLATTER_Z);

    // Reflejo en abanico: lo fija la luz, por eso no gira con el disco.
    const fan = painted(512, 512, (ctx) => {
      if (typeof ctx.createConicGradient !== "function") return;
      const cone = ctx.createConicGradient(-0.5, 256, 256);
      const lobes = [
        [0, 0],
        [0.16, 0.34],
        [0.24, 0.07],
        [0.42, 0],
        [0.52, 0.04],
        [0.66, 0.24],
        [0.74, 0.05],
        [0.9, 0],
        [1, 0],
      ];
      for (const [at, level] of lobes) {
        cone.addColorStop(at, `rgba(255,250,240,${level})`);
      }
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.arc(256, 256, 250, 0, Math.PI * 2);
      ctx.arc(256, 256, 87, 0, Math.PI * 2, true);
      ctx.fill();
    });
    sheenMat.map = fan;
    const sheen = mesh(new THREE.CircleGeometry(1.03, 96), sheenMat);
    sheen.rotation.x = -Math.PI / 2;
    sheen.position.set(PLATTER_X, 0.2235, PLATTER_Z);
    sheen.castShadow = false;
    sheen.receiveShadow = false;
    const spindle = turned(
      [
        [0.02, 0],
        [0.02, 0.045],
        [0.012, 0.06],
        [0, 0.062],
      ],
      armMat,
      PLATTER_X,
      0.222,
      PLATTER_Z,
    );
    deck.add(strobe, slip, recordGroup, sheen, spindle);

    // Botón de arranque y control de velocidad, del lado del brazo.
    deck.add(
      turned(
        [
          [0, 0],
          [0.12, 0],
          [0.12, 0.022],
          [0.105, 0.032],
          [0, 0.03],
        ],
        armMat,
        -1.52,
        0.114,
        0.93,
      ),
    );
    deck.add(box(0.1, 0.012, 0.66, 0.005, darkMat, 1.54, 0.116, 0.68));
    deck.add(box(0.13, 0.04, 0.075, 0.012, armMat, 1.54, 0.134, 0.78));

    // Base del brazo, fija al mueble.
    deck.add(
      turned(
        [
          [0, 0],
          [0.27, 0],
          [0.27, 0.03],
          [0.25, 0.045],
          [0.13, 0.05],
          [0.12, 0.13],
          [0, 0.13],
        ],
        armMat,
        ARM_PIVOT_X,
        0.114,
        ARM_PIVOT_Z,
      ),
    );
    // Horquilla donde descansa el tubo cuando no suena.
    const restX = ARM_PIVOT_X + Math.sin(ARM_REST_Y) * 0.86;
    const restZ = ARM_PIVOT_Z + Math.cos(ARM_REST_Y) * 0.86;
    const post = cylinder(0.022, 0.028, 0.29, armMat, 20);
    post.position.set(restX, 0.255, restZ);
    const cradle = box(0.13, 0.024, 0.05, 0.01, darkMat, restX, 0.405, restZ);
    cradle.rotation.y = ARM_REST_Y;
    deck.add(post, cradle);

    // Brazo: cardán, tubo en S, portacápsula, púa y contrapeso.
    const gimbal = cylinder(0.105, 0.105, 0.13, darkMat, 40);
    const crown = cylinder(0.075, 0.09, 0.03, armMat, 40);
    crown.position.y = 0.078;
    const tube = mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          [
            [0, 0.025, -0.28],
            [0, 0.025, 0.2],
            [0.018, 0.025, 0.62],
            [0.03, 0.022, 0.98],
            [0.004, 0.016, 1.24],
            [-0.012, 0.012, 1.36],
          ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        ),
        64,
        0.02,
        16,
      ),
      armMat,
    );
    const head = new THREE.Group();
    head.position.set(-0.014, 0, 1.36);
    head.rotation.y = -0.34;
    head.add(
      cylinder(0.026, 0.026, 0.05, armMat, 20).rotateX(Math.PI / 2),
      box(0.115, 0.022, 0.23, 0.008, darkMat, 0, 0.006, 0.12),
      box(0.075, 0.062, 0.12, 0.01, darkMat, 0, -0.034, 0.13),
      box(0.012, 0.01, 0.12, 0.004, armMat, 0.08, 0.008, 0.16),
    );
    const stylus = mesh(new THREE.ConeGeometry(0.01, 0.04, 12), armMat);
    stylus.rotation.x = Math.PI;
    stylus.position.set(0, -0.08, 0.16);
    head.add(stylus);
    const weight = cylinder(0.092, 0.092, 0.17, armMat, 48);
    weight.rotation.x = Math.PI / 2;
    weight.position.set(0, 0.025, -0.3);
    const dial = cylinder(0.094, 0.094, 0.03, darkMat, 48);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0, 0.025, -0.2);
    armGroup.add(gimbal, crown, tube, head, weight, dial);
    armGroup.position.set(ARM_PIVOT_X, ARM_PIVOT_Y, ARM_PIVOT_Z);
    armGroup.rotation.y = ARM_REST_Y;
    armGroup.rotation.x = ARM_REST_X;
    deck.add(armGroup);
    scene.add(deck);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const planePoint = new THREE.Vector3();
    const armPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -ARM_PIVOT_Y);

    let dragging = false;
    let armY = ARM_REST_Y;
    let armX = ARM_REST_X;
    let armYTarget = ARM_REST_Y;
    let armXTarget = ARM_REST_X;

    function headOverVinyl(yRot: number) {
      const hx = ARM_PIVOT_X + ARM_REACH * Math.sin(yRot);
      const hz = ARM_PIVOT_Z + ARM_REACH * Math.cos(yRot);
      return Math.hypot(hx - PLATTER_X, hz - PLATTER_Z) <= VINYL_RADIUS;
    }

    function poseTargets(onRecord: boolean) {
      armYTarget = onRecord ? ARM_PLAY_Y : ARM_REST_Y;
      armXTarget = onRecord ? ARM_PLAY_X : ARM_REST_X;
    }

    function applyArm(dt: number) {
      if (dragging) {
        armGroup.rotation.y = armY;
        armGroup.rotation.x = armX;
        return;
      }
      if (motion.matches) {
        armY = armYTarget;
        armX = armXTarget;
      } else {
        const k = 1 - Math.exp(-10 * dt);
        armY += (armYTarget - armY) * k;
        armX += (armXTarget - armX) * k;
      }
      armGroup.rotation.y = armY;
      armGroup.rotation.x = armX;
    }

    function yFromPointer(clientX: number, clientY: number, rect: DOMRect) {
      pointerNdc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      camera.updateMatrixWorld();
      raycaster.setFromCamera(pointerNdc, camera);
      const hit = raycaster.ray.intersectPlane(armPlane, planePoint);
      if (!hit) {
        const u = (clientX - rect.left) / rect.width;
        return THREE.MathUtils.lerp(
          ARM_REST_Y,
          ARM_PLAY_Y,
          THREE.MathUtils.clamp((0.78 - u) / 0.46, 0, 1),
        );
      }
      const y = Math.atan2(
        planePoint.x - ARM_PIVOT_X,
        planePoint.z - ARM_PIVOT_Z,
      );
      return THREE.MathUtils.clamp(y, ARM_PLAY_Y - 0.12, ARM_REST_Y + 0.08);
    }

    function setArmFromPointer(
      clientX: number,
      clientY: number,
      rect: DOMRect,
    ) {
      armY = yFromPointer(clientX, clientY, rect);
      const onRecord = headOverVinyl(armY);
      armX = onRecord ? ARM_PLAY_X : ARM_REST_X;
      armGroup.rotation.y = armY;
      armGroup.rotation.x = armX;
      draw();
      return onRecord;
    }

    function resize() {
      if (disposed || !renderer) return;
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      camera.aspect = width / height;
      // Preserve horizontal framing on phones so the tonearm remains visible.
      const fit = Math.max(1, 1.9 / camera.aspect);
      camera.position.set(0.15 * fit, 0.12 + 2.43 * fit, 3.55 * fit);
      camera.lookAt(0, 0.12, 0);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      draw();
    }

    function shouldSpin() {
      return visible && !motion.matches && !document.hidden;
    }

    function loop(time: number) {
      if (disposed) return;
      if (!visible || document.hidden) {
        lastTime = 0;
        applyArm(1);
        draw();
        return;
      }
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      if (shouldSpin()) {
        recordGroup.rotation.y += ((Math.PI * 2) / spinPeriod) * dt;
      }
      applyArm(dt);
      draw();
      // Con reduced-motion no gira nada: un frame alcanza hasta el próximo cambio.
      if (motion.matches && !dragging) {
        lastTime = 0;
        return;
      }
      frame = requestAnimationFrame(loop);
    }

    function syncLoop() {
      cancelAnimationFrame(frame);
      lastTime = 0;
      // A la vista, el brazo llega solo con su propia curva.
      applyArm(visible && !document.hidden ? 0 : 1);
      draw();
      if (!disposed && visible && !document.hidden) {
        frame = requestAnimationFrame(loop);
      }
    }

    function setRecord(record: VinylRecord) {
      if (disposed) return;
      dragging = false;
      poseTargets(false);
      syncLoop();
      const generation = ++coverGeneration;
      paintTypography(record);
      draw();
      if (!record.coverUrl) return;
      loader.load(
        record.coverUrl,
        (texture) => {
          if (disposed || generation !== coverGeneration) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = Math.min(
            renderer?.capabilities.getMaxAnisotropy() ?? 1,
            4,
          );
          coverTexture?.dispose();
          coverTexture = texture;
          setLabelMap(texture);
          draw();
        },
        undefined,
        () => {
          if (disposed || generation !== coverGeneration) return;
          paintTypography(record);
          draw();
        },
      );
    }

    const lost = () => fail();
    const onMotion = () => syncLoop();
    const onVisibility = () => syncLoop();
    const view = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0.12 },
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

    function setPlaying(next: boolean) {
      if (disposed) return;
      if (dragging) return;
      poseTargets(next);
      if (!visible || document.hidden) {
        applyArm(1);
        draw();
      } else {
        syncLoop();
      }
    }

    function beginDrag() {
      if (disposed) return;
      dragging = true;
    }

    function dragTo(clientX: number, clientY: number, rect: DOMRect) {
      if (disposed) return false;
      dragging = true;
      return setArmFromPointer(clientX, clientY, rect);
    }

    function endDrag() {
      if (disposed) {
        dragging = false;
        return false;
      }
      const onRecord = headOverVinyl(armY);
      dragging = false;
      poseTargets(onRecord);
      syncLoop();
      return onRecord;
    }

    palette();
    resize();
    setRecord(initial);

    return { setRecord, setPlaying, beginDrag, dragTo, endDrag, dispose };
  } catch {
    fail();
    return {
      setRecord: () => {},
      setPlaying: () => {},
      beginDrag: () => {},
      dragTo: () => false,
      endDrag: () => false,
      dispose: () => {},
    };
  }
}
