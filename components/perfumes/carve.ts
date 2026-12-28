/**
 * Talla sobre un campo de alturas en coma flotante: volúmenes, mechones y
 * cortes rectos. Trabaja en unidades de dibujo propias (centro y escala por
 * campo) y no pasa por un canvas, así que las curvas suaves no se escalonan.
 */

export type Field = {
  data: Float32Array;
  w: number;
  h: number;
  /** Posición en píxeles del origen de dibujo, y píxeles por unidad. */
  ox: number;
  oy: number;
  scale: number;
};

/** Bézier cúbica: x0, y0, x1, y1, x2, y2, x3, y3. */
type Curve = readonly number[];

const SEGMENTS = 14;

export function field(w: number, h: number, ox = 0, oy = 0, scale = 1): Field {
  return { data: new Float32Array(w * h), w, h, ox, oy, scale };
}

/** Recorre los píxeles de una caja dada en unidades de dibujo. */
function each(
  f: Field,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  visit: (index: number, x: number, y: number) => void,
) {
  const left = Math.max(0, Math.floor(f.ox + x0 * f.scale));
  const right = Math.min(f.w - 1, Math.ceil(f.ox + x1 * f.scale));
  const top = Math.max(0, Math.floor(f.oy + y0 * f.scale));
  const bottom = Math.min(f.h - 1, Math.ceil(f.oy + y1 * f.scale));
  for (let py = top; py <= bottom; py += 1) {
    const y = (py - f.oy) / f.scale;
    for (let px = left; px <= right; px += 1) {
      visit(py * f.w + px, (px - f.ox) / f.scale, y);
    }
  }
}

/** Visita una vez cada píxel a menos de `reach` de la curva. */
function along(
  f: Field,
  c: Curve,
  reach: number,
  visit: (index: number, distance: number, t: number, side: number) => void,
) {
  const px: number[] = [];
  const py: number[] = [];
  for (let s = 0; s <= SEGMENTS; s += 1) {
    const t = s / SEGMENTS;
    const m = 1 - t;
    const a = m * m * m;
    const b = 3 * m * m * t;
    const d = 3 * m * t * t;
    const e = t * t * t;
    px.push(a * c[0] + b * c[2] + d * c[4] + e * c[6]);
    py.push(a * c[1] + b * c[3] + d * c[5] + e * c[7]);
  }
  // Caja de la curva, con la distancia más corta vista en cada píxel.
  const x0 = Math.min(...px) - reach;
  const y0 = Math.min(...py) - reach;
  const x1 = Math.max(...px) + reach;
  const y1 = Math.max(...py) + reach;
  const left = Math.max(0, Math.floor(f.ox + x0 * f.scale));
  const top = Math.max(0, Math.floor(f.oy + y0 * f.scale));
  const width = Math.min(f.w - 1, Math.ceil(f.ox + x1 * f.scale)) - left + 1;
  const height = Math.min(f.h - 1, Math.ceil(f.oy + y1 * f.scale)) - top + 1;
  if (width <= 0 || height <= 0) return;
  const best = new Float32Array(width * height).fill(reach * reach);
  const where = new Float32Array(width * height);
  const sides = new Int8Array(width * height);
  for (let s = 0; s < SEGMENTS; s += 1) {
    const ax = px[s];
    const ay = py[s];
    const dx = px[s + 1] - ax;
    const dy = py[s + 1] - ay;
    const length = dx * dx + dy * dy || 1;
    each(
      f,
      Math.min(ax, ax + dx) - reach,
      Math.min(ay, ay + dy) - reach,
      Math.max(ax, ax + dx) + reach,
      Math.max(ay, ay + dy) + reach,
      (index, x, y) => {
        const p = Math.min(
          1,
          Math.max(0, ((x - ax) * dx + (y - ay) * dy) / length),
        );
        const ex = x - ax - dx * p;
        const ey = y - ay - dy * p;
        const d = ex * ex + ey * ey;
        const row = Math.floor(index / f.w) - top;
        const o = row * width + (index % f.w) - left;
        if (d >= best[o]) return;
        best[o] = d;
        where[o] = (s + p) / SEGMENTS;
        sides[o] = dx * ey - dy * ex < 0 ? -1 : 1;
      },
    );
  }
  for (let o = 0; o < best.length; o += 1) {
    if (!sides[o]) continue;
    const index = (top + Math.floor(o / width)) * f.w + left + (o % width);
    visit(index, Math.sqrt(best[o]), where[o], sides[o]);
  }
}

/**
 * Mechón de sección redonda que se afina de `r0` a `r1` y va de la altura
 * `z0` a `z1`; `comb` le peina surcos finos a lo largo.
 */
export function strand(
  f: Field,
  curve: Curve,
  [r0, r1]: readonly [number, number],
  [z0, z1]: readonly [number, number],
  rise: number,
  comb = 0,
) {
  along(f, curve, Math.max(r0, r1), (index, d, t, side) => {
    const r = r0 + (r1 - r0) * t;
    const q = d / r;
    if (q >= 1) return;
    const groove = comb * (0.5 - 0.5 * Math.cos(side * q * 9 + 1)) * (1 - q);
    const z = z0 + (z1 - z0) * t + rise * Math.sqrt(1 - q * q) - groove;
    if (z > f.data[index]) f.data[index] = z;
  });
}

/** Pliegue (o cordón, con `depth` negativo) que sigue una curva. */
export function fold(f: Field, curve: Curve, r: number, depth: number) {
  along(f, curve, r, (index, d, t) => {
    const ends = Math.min(1, 5 * Math.min(t, 1 - t) + 0.15);
    f.data[index] -= depth * ends * (1 - (d / r) ** 2) ** 2;
  });
}

/** Suma (o resta) un bulto blando de borde tangente. */
export function swell(
  f: Field,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  amount: number,
  turn = 0,
) {
  const reach = Math.max(rx, ry);
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  each(f, cx - reach, cy - reach, cx + reach, cy + reach, (index, x, y) => {
    const a = ((x - cx) * cos + (y - cy) * sin) / rx;
    const b = ((y - cy) * cos - (x - cx) * sin) / ry;
    const q = a * a + b * b;
    if (q < 1) f.data[index] += amount * (1 - q) ** 2;
  });
}

/**
 * Volumen simétrico por secciones: a cada altura `y` le tocan un medio ancho
 * y una altura de relieve, interpolados con suavidad.
 */
export function loft(
  f: Field,
  sections: readonly (readonly [y: number, half: number, z: number])[],
  power = 2.4,
) {
  const widest = Math.max(...sections.map(([, half]) => half));
  const last = sections.length - 1;
  each(f, -widest, sections[0][0], widest, sections[last][0], (index, x, y) => {
    let i = 0;
    while (i < last - 1 && y > sections[i + 1][0]) i += 1;
    const [ya, wa, za] = sections[i];
    const [yb, wb, zb] = sections[i + 1];
    const t = Math.min(1, Math.max(0, (y - ya) / (yb - ya)));
    const half = wa + (wb - wa) * t;
    const q = Math.abs(x) / half;
    if (q >= 1) return;
    const z = (za + (zb - za) * t) * Math.sqrt(1 - q ** power);
    if (z > f.data[index]) f.data[index] = z;
  });
}

/** Corte recto en V de puntas afiladas: dos facetas planas y un filo. */
export function cut(
  f: Field,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  half: number,
  depth: number,
) {
  const dx = bx - ax;
  const dy = by - ay;
  const length = Math.hypot(dx, dy);
  each(
    f,
    Math.min(ax, bx) - half,
    Math.min(ay, by) - half,
    Math.max(ax, bx) + half,
    Math.max(ay, by) + half,
    (index, x, y) => {
      const t = ((x - ax) * dx + (y - ay) * dy) / length;
      if (t <= 0 || t >= length) return;
      const d = Math.abs((x - ax) * dy - (y - ay) * dx) / length;
      // Las puntas se cierran en un tramo corto: el resto corre paralelo.
      const tip = Math.min(1, Math.min(t, length - t) / (half * 3.2));
      const reach = half * Math.sqrt(tip * (2 - tip));
      if (d >= reach) return;
      const z = 1 - depth * (reach / half) * (1 - d / reach);
      if (z < f.data[index]) f.data[index] = z;
    },
  );
}

/** Lectura bilineal en (u, v), con v hacia arriba. */
export function sample(f: Field, u: number, v: number) {
  const x = Math.min(f.w - 1.001, Math.max(0, u * (f.w - 1)));
  const y = Math.min(f.h - 1.001, Math.max(0, (1 - v) * (f.h - 1)));
  const i = Math.floor(y) * f.w + Math.floor(x);
  const fx = x % 1;
  const fy = y % 1;
  const top = f.data[i] * (1 - fx) + f.data[i + 1] * fx;
  const low = f.data[i + f.w] * (1 - fx) + f.data[i + f.w + 1] * fx;
  return top * (1 - fy) + low * fy;
}

/**
 * Cabeza de Medusa del frasco de Eros, medida sobre la foto: ±492 de ancho y
 * de 55 a 850 de alto, con y hacia abajo. Alas abiertas, melena con raya al
 * medio, rostro de estatua y las serpientes anudadas bajo el mentón.
 */
export function medusa(f: Field) {
  const flip = (c: Curve) => c.map((v, i) => (i % 2 ? v : -v));
  type Pair = readonly [number, number];
  const lock = (c: Curve, r: Pair, z: Pair, rise: number, comb = 0) => {
    strand(f, c, r, z, rise, comb);
    strand(f, flip(c), r, z, rise, comb);
  };
  const creases = (c: Curve, r: number, depth: number) => {
    fold(f, c, r, depth);
    fold(f, flip(c), r, depth);
  };
  const swells = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    amount: number,
    turn = 0,
  ) => {
    swell(f, x, y, rx, ry, amount, turn);
    swell(f, -x, y, rx, ry, amount, -turn);
  };

  // Masa del cráneo y de la melena, de la que salen los mechones.
  loft(
    f,
    [
      [150, 190, 0.12],
      [180, 235, 0.32],
      [240, 270, 0.44],
      [400, 285, 0.44],
      [540, 270, 0.36],
      [640, 215, 0.24],
      [700, 170, 0.12],
    ],
    3,
  );
  // Alas: una hoja ancha con el lomo grueso arriba y plumas que caen.
  lock(
    [170, 290, 290, 235, 395, 250, 440, 385],
    [92, 40],
    [0.22, 0.06],
    0.2,
    0.07,
  );
  lock(
    [165, 345, 240, 318, 306, 332, 330, 398],
    [28, 8],
    [0.42, 0.12],
    0.12,
    0.05,
  );
  lock(
    [170, 318, 262, 280, 345, 305, 372, 410],
    [30, 8],
    [0.42, 0.12],
    0.13,
    0.05,
  );
  lock(
    [170, 285, 280, 240, 385, 268, 412, 420],
    [32, 8],
    [0.42, 0.12],
    0.14,
    0.05,
  );
  lock(
    [165, 245, 285, 182, 425, 222, 450, 432],
    [36, 9],
    [0.42, 0.12],
    0.15,
    0.05,
  );
  lock(
    [150, 215, 285, 140, 466, 196, 482, 436],
    [46, 10],
    [0.42, 0.12],
    0.22,
    0.09,
  );

  // Rizos a los costados de la cara.
  lock(
    [215, 395, 320, 395, 368, 490, 300, 560],
    [36, 30],
    [0.32, 0.18],
    0.24,
    0.1,
  );
  lock(
    [205, 430, 275, 440, 300, 510, 240, 570],
    [32, 13],
    [0.42, 0.3],
    0.2,
    0.1,
  );
  lock(
    [300, 540, 330, 600, 270, 640, 215, 600],
    [32, 22],
    [0.18, 0.2],
    0.24,
    0.1,
  );
  lock(
    [215, 560, 262, 610, 240, 670, 205, 690],
    [28, 20],
    [0.24, 0.14],
    0.2,
    0.1,
  );

  // Serpientes: un lazo por lado y el nudo bajo el mentón.
  lock([225, 625, 318, 720, 300, 852, 200, 836], [22, 25], [0.1, 0.06], 0.32);
  lock([200, 836, 135, 826, 112, 775, 0, 792], [25, 20], [0.06, 0.08], 0.32);
  lock([214, 640, 178, 690, 140, 720, 128, 792], [18, 18], [0.12, 0.06], 0.28);

  // Rostro: escudo ancho en los pómulos que se afina hacia el mentón.
  loft(
    f,
    [
      [300, 150, 0.6],
      [380, 178, 0.68],
      [450, 186, 0.7],
      [530, 178, 0.7],
      [600, 152, 0.7],
      [660, 118, 0.69],
      [710, 82, 0.66],
      [738, 52, 0.56],
      [756, 20, 0.3],
    ],
    2.6,
  );
  swell(f, 0, 380, 120, 70, 0.05);
  swells(118, 545, 66, 62, 0.055);
  swells(112, 622, 46, 72, -0.05, 0.5);
  // Cuencas, párpados y cejas fruncidas hacia la nariz.
  swells(84, 484, 80, 46, -0.2, 0.06);
  swells(84, 490, 56, 25, 0.17, 0.08);
  creases([30, 494, 60, 460, 112, 458, 142, 492], 9, 0.07);
  creases([34, 500, 62, 524, 110, 522, 140, 498], 8, 0.06);
  creases([26, 452, 62, 418, 120, 408, 172, 452], 24, -0.11);
  creases([16, 408, 20, 420, 20, 430, 17, 446], 9, 0.03);
  // Nariz recta, con aletas y la sombra de abajo.
  fold(f, [0, 425, 0, 470, 0, 540, 0, 612], 36, -0.17);
  fold(f, [0, 480, 0, 530, 0, 560, 0, 600], 26, -0.08);
  swells(27, 572, 22, 19, 0.11);
  swells(42, 520, 26, 60, -0.05);
  swell(f, 0, 602, 46, 14, -0.09);
  // Boca: labios llenos separados por una línea hundida.
  swell(f, 0, 640, 96, 48, 0.06);
  creases([0, 624, 18, 610, 40, 620, 70, 638], 13, -0.07);
  fold(f, [-52, 654, -24, 668, 24, 668, 52, 654], 17, -0.1);
  fold(f, [-76, 640, -28, 634, 28, 634, 76, 640], 8, 0.15);
  swells(80, 640, 18, 20, -0.06);
  swell(f, 0, 686, 58, 15, -0.09);
  swell(f, 0, 714, 52, 30, 0.1);
  creases([50, 580, 74, 600, 92, 625, 94, 655], 13, 0.04);

  // Melena: ondas que nacen en la raya y enmarcan la frente.
  lock(
    [6, 318, 80, 308, 142, 345, 196, 452],
    [30, 13],
    [0.62, 0.46],
    0.24,
    0.1,
  );
  lock([8, 288, 95, 250, 178, 290, 232, 408], [34, 14], [0.6, 0.4], 0.24, 0.1);
  lock(
    [30, 240, 110, 190, 200, 210, 262, 330],
    [36, 14],
    [0.54, 0.34],
    0.24,
    0.1,
  );
  // Copete asimétrico: tres bucles que rompen la silueta de arriba.
  const crown = (c: Curve, r: Pair, z: Pair, rise: number) =>
    strand(f, c, r, z, rise, 0.1);
  crown(
    [-20, 262, -110, 230, -150, 120, -232, 208],
    [40, 40],
    [0.5, 0.3],
    0.26,
  );
  crown(
    [-60, 220, -130, 175, -185, 130, -205, 165],
    [30, 26],
    [0.52, 0.34],
    0.24,
  );
  crown([24, 262, 60, 150, 170, 80, 236, 200], [40, 20], [0.5, 0.3], 0.26);
  crown([50, 235, 90, 165, 150, 150, 190, 210], [28, 26], [0.56, 0.42], 0.22);
  crown([6, 300, -110, 220, -60, 60, 40, 110], [36, 38], [0.6, 0.34], 0.28);
  crown([10, 270, -50, 210, -20, 120, 60, 150], [28, 26], [0.62, 0.48], 0.24);
  crown([40, 110, 82, 140, 60, 200, 10, 236], [36, 22], [0.34, 0.6], 0.26);
  return f;
}
