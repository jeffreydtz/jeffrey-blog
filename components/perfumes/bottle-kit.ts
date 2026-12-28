import * as THREE from "three";
import {
  mergeVertices,
  toCreasedNormals,
} from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Caja de herramientas de los frascos: geometría (torneado, losa extruida,
 * superficie paramétrica), materiales de estudio y texturas de canvas
 * (etiquetas y relieves). Los frascos en sí viven en bottles.ts.
 */

export type Fonts = { sans: string; geometric: string; serif: string };

export type Painter = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  fonts: Fonts,
) => void;

export type BottleKit = {
  /** Registran recursos para liberarlos junto con la escena. */
  geo: <T extends THREE.BufferGeometry>(geometry: T) => T;
  mat: <T extends THREE.Material>(material: T) => T;
  tex: (width: number, height: number, paint: Painter) => THREE.CanvasTexture;
  /** Textura ya calculada (relieves): no se repinta al cargar las webfonts. */
  keep: <T extends THREE.Texture>(texture: T) => T;
};

export type Built = { group: THREE.Group; height: number };
/** Punto de contorno: x, y y radio de redondeo opcional. */
export type Corner = readonly [x: number, y: number, fillet?: number];

export const TAU = Math.PI * 2;

export const FONTS: Omit<Fonts, "serif"> = {
  sans: `"Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif`,
  geometric: `Futura, "Avenir Next", Avenir, "Century Gothic", Jost, "Helvetica Neue", Arial, sans-serif`,
};

/* ───────────────────────── geometría ───────────────────────── */

export function add(
  k: BottleKit,
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  x = 0,
  y = 0,
  z = 0,
  order = 0,
) {
  const item = new THREE.Mesh(k.geo(geometry), material);
  item.position.set(x, y, z);
  item.renderOrder = order;
  parent.add(item);
  return item;
}

/** Redondea los vértices que piden radio con un arco cuadrático. */
export function rounded(corners: readonly Corner[], closed: boolean) {
  const out: THREE.Vector2[] = [];
  const n = corners.length;
  corners.forEach(([x, y, fillet = 0], i) => {
    const corner = new THREE.Vector2(x, y);
    if (!fillet || (!closed && (i === 0 || i === n - 1))) {
      out.push(corner);
      return;
    }
    const before = corners[(i - 1 + n) % n];
    const after = corners[(i + 1) % n];
    const a = new THREE.Vector2(before[0], before[1]).sub(corner);
    const b = new THREE.Vector2(after[0], after[1]).sub(corner);
    const start = a.clone().setLength(Math.min(fillet, a.length() * 0.5));
    const end = b.clone().setLength(Math.min(fillet, b.length() * 0.5));
    const steps = fillet > 0.08 ? 10 : 4;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      out.push(
        corner
          .clone()
          .addScaledVector(start, (1 - t) * (1 - t))
          .addScaledVector(end, t * t),
      );
    }
  });
  return out;
}

/** Suaviza curvas y conserva filos por encima de `angle`. */
function crease(geometry: THREE.BufferGeometry, angle: number) {
  const creased = toCreasedNormals(geometry, angle);
  if (creased !== geometry) geometry.dispose();
  return creased;
}

/** Sólido de revolución: perfil (radio, altura) con cantos redondeados. */
export function lathe(
  k: BottleKit,
  parent: THREE.Object3D,
  profile: readonly Corner[],
  material: THREE.Material,
  y = 0,
  order = 0,
  segments = 72,
) {
  return add(
    k,
    parent,
    crease(new THREE.LatheGeometry(rounded(profile, false), segments), 0.62),
    material,
    0,
    y,
    0,
    order,
  );
}

/** Cilindro apoyado en `y`, con el canto apenas matado. */
export function cyl(
  k: BottleKit,
  parent: THREE.Object3D,
  radius: number,
  height: number,
  material: THREE.Material,
  y: number,
  edge = 0.012,
  order = 0,
) {
  return lathe(
    k,
    parent,
    [
      [0, 0],
      [radius, 0, edge],
      [radius, height, edge],
      [0, height],
    ],
    material,
    y,
    order,
  );
}

/** Losa: contorno frontal extruido en z, centrado, con bisel redondeado. */
export function slab(
  k: BottleKit,
  parent: THREE.Object3D,
  outline: readonly Corner[],
  depth: number,
  bevel: number,
  material: THREE.Material,
  hole?: readonly Corner[],
  order = 0,
) {
  const shape = new THREE.Shape(rounded(outline, true));
  if (hole) shape.holes.push(new THREE.Path(rounded(hole, true)));
  const raw = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: bevel > 0.04 ? 7 : 3,
  });
  raw.deleteAttribute("uv");
  raw.deleteAttribute("normal");
  raw.translate(0, 0, -depth / 2 + bevel);
  const welded = mergeVertices(raw, 1e-4);
  raw.dispose();
  return add(k, parent, crease(welded, 0.6), material, 0, 0, 0, order);
}

/**
 * Superficie paramétrica (u, v en 0–1) con filos según `angle`; con "smooth"
 * las normales salen de la propia función, sin escalones de la malla.
 */
export function surface(
  k: BottleKit,
  parent: THREE.Object3D,
  us: readonly number[],
  vs: readonly number[],
  point: (u: number, v: number) => readonly [number, number, number],
  material: THREE.Material,
  angle: number | "smooth",
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (const v of vs) {
    for (const u of us) {
      positions.push(...point(u, v));
      uvs.push(u, v);
    }
  }
  const w = us.length;
  for (let j = 0; j < vs.length - 1; j += 1) {
    for (let i = 0; i < w - 1; i += 1) {
      const a = j * w + i;
      index.push(a, a + 1, a + w, a + 1, a + w + 1, a + w);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  if (angle !== "smooth") {
    return add(k, parent, crease(geometry, angle), material);
  }
  const normals: number[] = [];
  const du = new THREE.Vector3();
  const dv = new THREE.Vector3();
  const back = new THREE.Vector3();
  const e = 1e-3;
  for (const v of vs) {
    const [low, high] = [Math.max(0, v - e), Math.min(1, v + e)];
    for (const u of us) {
      du.fromArray(point(u + e, v)).sub(back.fromArray(point(u - e, v)));
      dv.fromArray(point(u, high)).sub(back.fromArray(point(u, low)));
      normals.push(...du.cross(dv).normalize().toArray());
    }
  }
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return add(k, parent, geometry, material);
}

export function steps(count: number) {
  return Array.from({ length: count + 1 }, (_, i) => i / count);
}

/**
 * Banda cilíndrica abierta con la textura centrada al frente (+z).
 * `arc` < 2π deja una etiqueta parcial; 2π envuelve con la costura atrás.
 */
export function wrap(
  k: BottleKit,
  parent: THREE.Object3D,
  radius: number,
  height: number,
  y: number,
  material: THREE.Material,
  arc = TAU,
  order = 2,
) {
  return add(
    k,
    parent,
    new THREE.CylinderGeometry(
      radius,
      radius,
      height,
      Math.max(12, Math.round((arc / TAU) * 72)),
      1,
      true,
      -arc / 2,
      arc,
    ),
    material,
    0,
    y + height / 2,
    0,
    order,
  );
}

export function plane(
  k: BottleKit,
  parent: THREE.Object3D,
  w: number,
  h: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
  order = 2,
) {
  return add(
    k,
    parent,
    new THREE.PlaneGeometry(w, h),
    material,
    x,
    y,
    z,
    order,
  );
}

/* ───────────────────────── materiales ───────────────────────── */

type Physical = THREE.MeshPhysicalMaterialParameters;

/**
 * Vidrio transparente de verdad: refracta el jugo y el papel de atrás. Donde
 * la superficie se pone de canto se oscurece (`rim`), que es lo que dibuja el
 * vidrio claro sobre un fondo claro.
 */
export function crystal(
  k: BottleKit,
  { rim = 0.9, ...extra }: Physical & { rim?: number } = {},
) {
  const material = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.02,
    transmission: 1,
    thickness: 0.35,
    ior: 1.48,
    attenuationColor: new THREE.Color("#c9d2d2"),
    attenuationDistance: 2.2,
    envMapIntensity: 1.15,
    ...extra,
  });
  const uniforms = { uRim: { value: rim } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uRim;")
      .replace(
        "#include <transmission_fragment>",
        `#include <transmission_fragment>
        float glassEdge = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), 1.35);
        totalDiffuse *= mix(vec3(1.0), vec3(0.20, 0.21, 0.23), glassEdge * uRim);`,
      );
  };
  return k.mat(material);
}

/** Negro piano, vidrio opaco, laca: brillante y con capa de barniz. */
export function gloss(
  k: BottleKit,
  color: THREE.ColorRepresentation,
  extra: Physical = {},
) {
  return k.mat(
    new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      ...extra,
    }),
  );
}

export function metal(
  k: BottleKit,
  color: THREE.ColorRepresentation,
  roughness = 0.25,
  extra: THREE.MeshStandardMaterialParameters = {},
) {
  return k.mat(
    new THREE.MeshStandardMaterial({
      color,
      metalness: 1,
      roughness,
      ...extra,
    }),
  );
}

export function matte(
  k: BottleKit,
  color: THREE.ColorRepresentation,
  roughness = 0.7,
  extra: THREE.MeshStandardMaterialParameters = {},
) {
  return k.mat(new THREE.MeshStandardMaterial({ color, roughness, ...extra }));
}

/**
 * Líquido o vidrio teñido a contraluz. El color depende de cuánta materia
 * cruza la mirada: `facing` donde se ve de frente, `edge` hacia el contorno.
 * `alpha` (de frente, en el borde) lo vuelve translúcido.
 */
export function tinted(
  k: BottleKit,
  facing: THREE.ColorRepresentation,
  edge: THREE.ColorRepresentation,
  options: Physical & {
    curve?: number;
    glow?: number;
    alpha?: readonly [number, number];
  } = {},
) {
  const { curve = 1.5, glow = 0.8, alpha, ...extra } = options;
  const material = new THREE.MeshPhysicalMaterial({
    color: facing,
    roughness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    ...(alpha ? { transparent: true, depthWrite: false } : {}),
    ...extra,
  });
  const uniforms = {
    uFacing: { value: new THREE.Color(facing) },
    uEdge: { value: new THREE.Color(edge) },
    uTint: {
      value: new THREE.Vector4(
        curve,
        glow,
        alpha ? alpha[0] : 1,
        alpha ? alpha[1] : 1,
      ),
    },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 uFacing;
        uniform vec3 uEdge;
        uniform vec4 uTint;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float tintEdge = pow(1.0 - saturate(abs(dot(normal, normalize(vViewPosition)))), uTint.x);
        vec3 tintColor = mix(uFacing, uEdge, tintEdge);
        diffuseColor.rgb = tintColor * 0.3;
        diffuseColor.a *= mix(uTint.z, uTint.w, tintEdge);
        totalEmissiveRadiance += tintColor * uTint.y;`,
      );
  };
  return k.mat(material);
}

/**
 * Contorno del vidrio curvo: la refracción junta la oscuridad del cuarto
 * hacia los costados del cilindro y deja limpio el centro.
 */
export function glassContour(k: BottleKit) {
  return tinted(k, "#f4f5f5", "#1c1f22", {
    alpha: [0, 0.85],
    curve: 3.2,
    glow: 0.05,
    roughness: 0.03,
  });
}

/** Tinta impresa sobre el frasco: textura con alfa, sin iluminación. */
export function print(k: BottleKit, map: THREE.Texture, opacity = 1) {
  return k.mat(
    new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
    }),
  );
}

/* ───────────────────────── canvas y relieve ───────────────────────── */

/** Texto centrado con tracking manual (letterSpacing no es universal). */
export function tracked(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  tracking: number,
) {
  const chars = [...text];
  const widths = chars.map((char) => ctx.measureText(char).width);
  const total =
    widths.reduce((sum, w) => sum + w, 0) + tracking * (chars.length - 1);
  const align = ctx.textAlign;
  ctx.textAlign = "left";
  let x = cx - total / 2;
  chars.forEach((char, index) => {
    ctx.fillText(char, x, y);
    x += widths[index] + tracking;
  });
  ctx.textAlign = align;
}

export function centered(ctx: CanvasRenderingContext2D) {
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
}

export type Relief = {
  /** Mapa de normales listo para `normalMap`. */
  normal: THREE.CanvasTexture;
  /** El mapa de alturas pintado, para sombrear el color a juego. */
  height: HTMLCanvasElement;
  /** Las alturas ya talladas y suavizadas, fila por fila. */
  field: Float32Array;
  /** Altura 0–1 en (u, v), con v hacia arriba. */
  sample: (u: number, v: number) => number;
};

/**
 * Relieve: se pinta un mapa de alturas en grises (negro = hundido) y se
 * derivan las normales. `soften` pasa un desenfoque para matar los cantos y
 * `carve` retoca las alturas en coma flotante antes de suavizar.
 */
export function relief(
  k: BottleKit,
  w: number,
  h: number,
  strength: number,
  paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  soften = 1,
  carve?: (data: Float32Array, w: number, h: number) => void,
): Relief {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  paint(ctx, w, h);
  const pixels = ctx.getImageData(0, 0, w, h).data;
  let field = new Float32Array(w * h);
  for (let i = 0; i < field.length; i += 1) field[i] = pixels[i * 4] / 255;
  carve?.(field, w, h);
  const wrapX = (x: number) => (x + w) % w;
  const clampY = (y: number) => Math.min(h - 1, Math.max(0, y));
  for (let pass = 0; pass < soften; pass += 1) {
    const next = new Float32Array(w * h);
    for (let y = 0; y < h; y += 1) {
      const up = clampY(y - 1) * w;
      const row = y * w;
      const down = clampY(y + 1) * w;
      for (let x = 0; x < w; x += 1) {
        const l = wrapX(x - 1);
        const r = wrapX(x + 1);
        next[row + x] =
          (field[row + x] * 4 +
            (field[row + l] +
              field[row + r] +
              field[up + x] +
              field[down + x]) *
              2 +
            field[up + l] +
            field[up + r] +
            field[down + l] +
            field[down + r]) /
          16;
      }
    }
    field = next;
  }

  const image = new ImageData(w, h);
  for (let y = 0; y < h; y += 1) {
    const up = clampY(y - 1) * w;
    const down = clampY(y + 1) * w;
    for (let x = 0; x < w; x += 1) {
      const nx =
        (field[y * w + wrapX(x - 1)] - field[y * w + wrapX(x + 1)]) * strength;
      const ny = (field[down + x] - field[up + x]) * strength;
      const scale = 127.5 / Math.sqrt(nx * nx + ny * ny + 1);
      const o = (y * w + x) * 4;
      image.data[o] = nx * scale + 127.5;
      image.data[o + 1] = ny * scale + 127.5;
      image.data[o + 2] = scale + 127.5;
      image.data[o + 3] = 255;
    }
  }
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  out.getContext("2d")?.putImageData(image, 0, 0);
  const normal = k.keep(new THREE.CanvasTexture(out));
  normal.anisotropy = 4;
  return {
    normal,
    height: canvas,
    field,
    sample: (u, v) =>
      field[
        clampY(Math.round((1 - v) * (h - 1))) * w +
          Math.min(w - 1, Math.max(0, Math.round(u * (w - 1))))
      ],
  };
}

export function gray(level: number) {
  const v = Math.round(Math.min(1, Math.max(0, level)) * 255);
  return `rgb(${v},${v},${v})`;
}
