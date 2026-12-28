import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { PerfumeId } from "@/lib/perfumes-data";
import {
  add,
  centered,
  cord,
  crystal,
  cyl,
  glassContour,
  gloss,
  gray,
  lathe,
  matte,
  metal,
  plane,
  print,
  relief,
  slab,
  steps,
  surface,
  TAU,
  tinted,
  tracked,
  wrap,
  type BottleKit,
  type Built,
  type Corner,
} from "./bottle-kit";

/**
 * Frascos procedurales de /perfumes: geometría y materiales de Three.js más
 * texturas de canvas para etiquetas y relieves. Sin GLB ni imágenes externas.
 *
 * Cada constructor arma el frasco con el eje en x = 0 y la base en y = 0, en
 * unidades propias medidas sobre la foto de referencia, y devuelve su altura
 * natural; `buildBottle` lo escala a una altura de estante que conserva el
 * tamaño relativo entre frascos.
 */

/* ════════════════════ 1 · Stronger With You Powerfully ════════════════════ */

function strongerWithYou(k: BottleKit): Built {
  const group = new THREE.Group();
  const gunmetal = metal(k, "#6b625e", 0.13);

  // Jugo: granate denso al centro, brasa hacia los bordes; se afina abajo.
  slab(
    k,
    group,
    [
      [-0.5, 0.33, 0.2],
      [0.5, 0.33, 0.2],
      [0.62, 1.53, 0.17],
      [0.29, 1.61, 0.06],
      [0.23, 1.72],
      [-0.23, 1.72],
      [-0.29, 1.61, 0.06],
      [-0.62, 1.53, 0.17],
    ],
    0.5,
    0.16,
    tinted(k, "#5a0b04", "#c93a10", { curve: 1.5, glow: 0.75, roughness: 0.2 }),
  );
  // Bloque exterior de vidrio grueso, con hombros que suben al cuello.
  slab(
    k,
    group,
    [
      [-0.75, 0, 0.2],
      [0.75, 0, 0.2],
      [0.75, 1.6, 0.24],
      [0.34, 1.68, 0.1],
      [0.3, 1.75],
      [-0.3, 1.75],
      [-0.34, 1.68, 0.1],
      [-0.75, 1.6, 0.24],
    ],
    0.8,
    0.15,
    crystal(k, { thickness: 0.3 }),
  );

  // Cuello: anillos entrelazados, cada uno con su inclinación.
  cyl(k, group, 0.285, 0.36, gunmetal, 1.72);
  const rings: [number, number, number][] = [
    [1.78, 0.02, 0.3],
    [1.85, 0.1, 1.9],
    [1.91, -0.12, 0.4],
    [1.97, 0.09, 2.6],
    [2.04, -0.03, 0.2],
  ];
  for (const [y, tilt, phase] of rings) {
    const ring = add(
      k,
      group,
      new THREE.TorusGeometry(0.287, 0.037, 16, 64),
      gunmetal,
      0,
      y,
    );
    ring.rotation.set(
      Math.PI / 2 + tilt * Math.cos(phase),
      tilt * Math.sin(phase),
      0,
    );
  }
  add(k, group, new THREE.SphereGeometry(0.338, 64, 48), gunmetal, 0, 2.35);

  const front = k.tex(1024, 720, (ctx, w, h, { geometric }) => {
    centered(ctx);
    ctx.fillStyle = "#fdf8f4";
    ctx.font = `400 92px ${geometric}`;
    tracked(ctx, "STRONGER WITH", w / 2, 78, 8);
    ctx.font = `400 88px ${geometric}`;
    tracked(ctx, "POWERFULLY", w / 2, 652, 14);
    // YOU, a trazo fino; la O son los anillos del cuello vistos de frente.
    ctx.strokeStyle = "#fdf8f4";
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(34, 178);
    ctx.lineTo(160, 366);
    ctx.lineTo(286, 178);
    ctx.moveTo(160, 366);
    ctx.lineTo(160, 536);
    ctx.moveTo(748, 178);
    ctx.lineTo(748, 418);
    ctx.bezierCurveTo(748, 578, 984, 578, 984, 418);
    ctx.lineTo(984, 178);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(512, 356, 186, 180, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 11;
    ctx.strokeStyle = "rgba(226,206,198,0.75)";
    for (const [dx, dy, rx, ry, turn] of [
      [14, 18, 184, 172, 0.5],
      [6, 30, 166, 186, -0.6],
    ]) {
      ctx.beginPath();
      ctx.ellipse(512 + dx, 356 + dy, rx, ry, turn, 0, TAU);
      ctx.stroke();
    }
  });
  plane(k, group, 0.74, 0.52, print(k, front), 0, 0.96, 0.404);

  // Marca grabada en la base de vidrio, con el águila al medio.
  const brand = k.tex(1024, 96, (ctx, w, h, { serif }) => {
    centered(ctx);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(70,60,66,0.95)";
    ctx.shadowOffsetY = 3;
    ctx.shadowBlur = 3;
    ctx.font = `500 70px ${serif}`;
    ctx.textAlign = "right";
    ctx.fillText("EMPORIO", w / 2 - 84, h / 2 + 3, 410);
    ctx.textAlign = "left";
    ctx.fillText("ARMANI", w / 2 + 84, h / 2 + 3, 410);
    for (let i = 0; i < 5; i += 1) {
      const half = 78 - i * 15;
      ctx.fillRect(w / 2 - half, 22 + i * 13, half - 6, 6);
      ctx.fillRect(w / 2 + 6, 22 + i * 13, half - 6, 6);
    }
  });
  plane(k, group, 0.74, 0.07, print(k, brand), 0, 0.2, 0.404);

  return { group, height: 2.688 };
}

/* ═════════════════════ 2 · Odyssey Mandarin Sky (LE) ═════════════════════ */

function mandarinSky(k: BottleKit): Built {
  const group = new THREE.Group();
  const orange = matte(k, "#ff7424", 0.44);
  const R = 0.75;
  const H = 1.76;
  const TW = 2048;
  const TH = 768;

  // Costura del panel frontal: sube por los lados y redondea arriba.
  const seam = new Path2D();
  const left = TW * 0.275;
  const right = TW * 0.725;
  seam.moveTo(left, TH * 0.64);
  seam.lineTo(left, 74);
  seam.quadraticCurveTo(left, 26, left + 48, 26);
  seam.lineTo(right - 48, 26);
  seam.quadraticCurveTo(right, 26, right, 74);
  seam.lineTo(right, TH * 0.64);
  const hem = new Path2D();
  hem.moveTo(0, TH - 24);
  hem.lineTo(TW, TH - 24);

  const words = (ctx: CanvasRenderingContext2D, sans: string) => {
    centered(ctx);
    ctx.font = `600 45px ${sans}`;
    tracked(ctx, "ODYSSEY", TW / 2, 342, 21);
    ctx.font = `700 37px ${sans}`;
    tracked(ctx, "EAU DE PARFUM", TW / 2, 482, 4);
    ctx.font = `600 36px ${sans}`;
    tracked(ctx, "LIMITED EDITION", TW / 2, 676, 5);
    ctx.save();
    ctx.translate(TW / 2, 412);
    ctx.rotate(-0.02);
    ctx.font = `italic 700 60px "Bradley Hand", "Segoe Print", "Marker Felt", Caveat, "Comic Sans MS", cursive`;
    ctx.fillText("MandarinSky", 0, 0, 356);
    ctx.restore();
  };

  const embossed = relief(
    k,
    TW,
    TH,
    5,
    (ctx, w, h) => {
      ctx.fillStyle = gray(0.6);
      ctx.fillRect(0, 0, w, h);
      // Grano del cuero.
      for (let i = 0; i < 9000; i += 1) {
        const x = (i * 733.7) % w;
        const y = (i * 397.3) % h;
        ctx.fillStyle = i % 2 ? gray(0.63) : gray(0.57);
        ctx.fillRect(x, y, 4 + (i % 5), 3 + (i % 3));
      }
      ctx.lineWidth = 9;
      ctx.strokeStyle = gray(0.4);
      ctx.stroke(seam);
      ctx.stroke(hem);
      ctx.fillStyle = gray(0.12);
      words(ctx, `"Avenir Next", "Helvetica Neue", Arial, sans-serif`);
    },
    1,
  );
  const leather = k.tex(TW, TH, (ctx, w, h) => {
    ctx.fillStyle = "#35bcd6";
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.55;
    ctx.drawImage(embossed.height, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "#102a3a";
    ctx.lineWidth = 5;
    ctx.setLineDash([17, 9]);
    ctx.stroke(seam);
    ctx.stroke(hem);
    ctx.setLineDash([]);
  });
  const sleeve = matte(k, "#ffffff", 0.62, {
    map: leather,
    normalMap: embossed.normal,
  });
  const hide = matte(k, "#33b7d1", 0.6);

  // Cuerpo de cuero sobre el vidrio, con el canto superior a la vista.
  cyl(k, group, R - 0.035, H + 0.03, matte(k, "#1f8fae", 0.3), 0, 0.03);
  wrap(k, group, R, H - 0.03, 0.012, sleeve, TAU, 0);
  lathe(
    k,
    group,
    [
      [R - 0.04, H - 0.05],
      [R - 0.02, H, 0.01],
      [R, H - 0.018, 0.01],
      [R, H - 0.05],
    ],
    hide,
  );
  // Correa ancha y presilla.
  lathe(
    k,
    group,
    [
      [R, 0],
      [R + 0.028, 0.012, 0.012],
      [R + 0.028, 0.268, 0.012],
      [R, 0.28],
    ],
    hide,
    1.21,
  );
  add(
    k,
    group,
    new RoundedBoxGeometry(0.19, 0.315, 0.05, 4, 0.02),
    hide,
    0,
    1.345,
    R + 0.03,
  );

  // Tapa: aro bajo, falda cóncava, ranura y tambor superior.
  const top = H + 0.02;
  lathe(
    k,
    group,
    [
      [0, 0],
      [0.65, 0, 0.012],
      [0.65, 0.2, 0.03],
      [0.565, 0.235, 0.05],
      [0.515, 0.34, 0.03],
      [0.475, 0.345],
      [0.475, 0.375],
      [0.512, 0.38, 0.012],
      [0.512, 0.81, 0.03],
      [0, 0.825],
    ],
    orange,
    top,
  );
  // Asa: fleje plano de esquinas redondas, con sus dos anclajes.
  slab(
    k,
    group,
    [
      [0.4, top + 0.72, 0.01],
      [0.56, top + 0.72, 0.01],
      [0.56, top + 0.735],
      [0.88, top + 0.735, 0.09],
      [0.88, top + 0.19, 0.09],
      [0.66, top + 0.19],
      [0.66, top + 0.15],
      [0.955, top + 0.15, 0.15],
      [0.955, top + 0.79, 0.15],
      [0.62, top + 0.79],
      [0.62, top + 0.812, 0.01],
      [0.4, top + 0.812, 0.01],
    ],
    0.2,
    0.016,
    orange,
  );
  const stub = add(
    k,
    group,
    new THREE.CapsuleGeometry(0.05, 0.16, 8, 20),
    orange,
    0.66,
    top + 0.17,
  );
  stub.rotation.z = Math.PI / 2;

  return { group, height: top + 0.825 };
}

/* ═══════════════════════════════ 3 · Khamrah ═══════════════════════════════ */

/** Hoja tallada: huso con un filo central, hundido en el vidrio. */
function leafCut(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  width: number,
  angle: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  for (let i = 0; i < 6; i += 1) {
    const t = 1 - i / 6;
    ctx.fillStyle = gray(0.78 - i * 0.13);
    ctx.beginPath();
    ctx.moveTo((-length / 2) * (0.75 + t * 0.25), 0);
    ctx.quadraticCurveTo(0, -width * t, (length / 2) * (0.75 + t * 0.25), 0);
    ctx.quadraticCurveTo(0, width * t, (-length / 2) * (0.75 + t * 0.25), 0);
    ctx.fill();
  }
  ctx.restore();
}

function khamrah(k: BottleKit): Built {
  const group = new THREE.Group();
  const W = 1.2;
  const D = 0.86;
  const bodyH = 1.16;
  const capH = 0.78;

  /**
   * Talla de cada cara: dos campos de hojas diagonales que se cruzan sobre
   * una diagonal, y una franja de acanaladuras verticales en el borde.
   */
  const cuts = (lean: 1 | -1) =>
    relief(
      k,
      768,
      768,
      11,
      (ctx, w, h) => {
        ctx.fillStyle = gray(0.9);
        ctx.fillRect(0, 0, w, h);
        const field = (clip: number[][], angle: number, shift: number) => {
          ctx.save();
          ctx.beginPath();
          clip.forEach(([x, y], i) =>
            i ? ctx.lineTo(x * w, y * h) : ctx.moveTo(x * w, y * h),
          );
          ctx.closePath();
          ctx.clip();
          ctx.translate(w / 2, h / 2);
          ctx.rotate(angle);
          for (let row = -9; row <= 9; row += 1) {
            const drift = ((row * 97 + shift) % 160) - 80;
            for (let col = -2; col <= 2; col += 1) {
              leafCut(
                ctx,
                col * 372 + drift,
                row * 62,
                390 - ((row * 53 + col * 31 + 400) % 90),
                50,
                0.05 * Math.sin(row * 1.7),
              );
            }
          }
          ctx.restore();
        };
        const split = 0.84;
        field(
          [
            [0, 0],
            [split, 0],
            [split, 0.12],
            [0.08, 1],
            [0, 1],
          ],
          0.86 * lean,
          20,
        );
        field(
          [
            [split, 0.12],
            [split, 1],
            [0.08, 1],
          ],
          -0.8 * lean,
          90,
        );
        for (let i = 0; i < 3; i += 1) {
          leafCut(
            ctx,
            w * (split + 0.032 + i * 0.05),
            h / 2,
            h * 1.25,
            26,
            Math.PI / 2,
          );
        }
      },
      2,
    );
  const bodyCut = cuts(-1);
  const capCut = cuts(1);
  const cutGlass = (map: THREE.Texture) =>
    crystal(k, {
      normalMap: map,
      thickness: 0.22,
      envMapIntensity: 1.35,
      attenuationColor: new THREE.Color("#e6dccb"),
    });
  const gold = metal(k, "#e0b45c", 0.2);

  // Jugo ámbar sobre un fondo grueso de vidrio.
  add(
    k,
    group,
    new RoundedBoxGeometry(W - 0.17, bodyH - 0.32, D - 0.17, 4, 0.05),
    tinted(k, "#c4660c", "#f2a02c", { curve: 1, glow: 0.76 }),
    0,
    0.25 + (bodyH - 0.32) / 2,
  );
  add(
    k,
    group,
    new RoundedBoxGeometry(W, bodyH, D, 4, 0.035),
    cutGlass(bodyCut.normal),
    0,
    bodyH / 2,
  );

  // Tapa de cristal, apenas más angosta, con el pulverizador dorado adentro.
  const capY = bodyH + 0.018;
  cyl(k, group, 0.23, 0.05, gold, capY);
  cyl(k, group, 0.15, 0.3, gold, capY + 0.05);
  cyl(k, group, 0.125, 0.2, gold, capY + 0.36);
  add(
    k,
    group,
    new RoundedBoxGeometry(W - 0.05, capH, D - 0.05, 4, 0.035),
    cutGlass(capCut.normal),
    0,
    capY + capH / 2,
  );

  const plaque = k.tex(512, 512, (ctx, w, h, { sans, geometric }) => {
    const fill = ctx.createLinearGradient(0, 0, w, h);
    fill.addColorStop(0, "#eac068");
    fill.addColorStop(0.45, "#dca83f");
    fill.addColorStop(0.6, "#f0cc7b");
    fill.addColorStop(1, "#c8922f");
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
    centered(ctx);
    ctx.fillStyle = "#fffaf0";
    ctx.font = `600 205px "Noto Kufi Arabic", "Geeza Pro", "Noto Sans Arabic", "Segoe UI", Tahoma, ${sans}`;
    ctx.fillText("خمرة", w / 2, 176, 400);
    ctx.font = `700 70px ${geometric}`;
    tracked(ctx, "KHAMRAH", w / 2, 316, 5);
    ctx.font = `500 62px ${geometric}`;
    ctx.fillText("Lattafa", w / 2, 422);
  });
  add(
    k,
    group,
    new RoundedBoxGeometry(0.47, 0.49, 0.022, 3, 0.008),
    metal(k, "#ffffff", 0.36, { map: plaque, metalness: 0.45 }),
    0.06,
    0.54,
    D / 2 + 0.012,
    3,
  );

  return { group, height: capY + capH };
}

/* ════════════════════════════ 4 · Bharara King ════════════════════════════ */

function bhararaKing(k: BottleKit): Built {
  const group = new THREE.Group();
  const R = 0.5;
  const copper = metal(k, "#8f5a48", 0.27);

  // Vidrio ahumado, casi espejado, sobre un pie de vidrio claro.
  cyl(k, group, R - 0.012, 0.3, crystal(k, { thickness: 0.4 }), 0, 0.03);
  lathe(
    k,
    group,
    [
      [0, 0.24],
      [R - 0.02, 0.24, 0.06],
      [R - 0.006, 0.36],
      [R - 0.006, 1.86, 0.34],
      [0.31, 2.03, 0.09],
      [0.28, 2.1],
      [0, 2.1],
    ],
    tinted(k, "#8f8189", "#5d5157", {
      curve: 1.6,
      glow: 0.32,
      roughness: 0.08,
      metalness: 0.35,
    }),
  );

  /**
   * Celosía: una trama hexagonal donde los puntos medios de cada lado se unen
   * en estrella de seis puntas, con rayos del hexágono central a los vértices.
   */
  const LW = 2048;
  const LH = 1088;
  const lattice = k.tex(LW, LH, (ctx, w, h) => {
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ffffff";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 17;
    const cell = w / 14;
    const side = cell / Math.sqrt(3);
    const mid = (i: number): [number, number] => [
      Math.cos((i * Math.PI) / 3) * (cell / 2),
      Math.sin((i * Math.PI) / 3) * (cell / 2),
    ];
    for (let row = -1; row * side * 1.5 < h + side * 2; row += 1) {
      for (let col = -1; col <= 15; col += 1) {
        ctx.save();
        ctx.translate(
          col * cell + (Math.abs(row) % 2 ? cell / 2 : 0),
          row * side * 1.5,
        );
        ctx.beginPath();
        for (let i = 0; i < 6; i += 1) {
          ctx.moveTo(...mid(i));
          ctx.lineTo(...mid(i + 2));
          const a = (i * Math.PI) / 3 + Math.PI / 6;
          ctx.moveTo(Math.cos(a) * side * 0.5, Math.sin(a) * side * 0.5);
          ctx.lineTo(Math.cos(a) * side, Math.sin(a) * side);
        }
        ctx.stroke();
        ctx.restore();
      }
    }
    // Ventana del nombre y borde superior recortado.
    ctx.fillStyle = "#000000";
    ctx.fillRect(w * 0.383, h * 0.095, w * 0.234, h * 0.69);
    ctx.fillRect(0, 0, w, 7);
  });
  wrap(
    k,
    group,
    R + 0.004,
    1.67,
    0.02,
    metal(k, "#e3a27c", 0.2, {
      alphaMap: lattice,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: 1.3,
    }),
  );
  const name = k.tex(1024, 1176, (ctx, w, h, { sans }) => {
    centered(ctx);
    ctx.fillStyle = "#7c3320";
    ctx.font = `800 138px ${sans}`;
    tracked(ctx, "BHARARA", w / 2, h * 0.22, 7);
    ctx.font = `800 100px ${sans}`;
    tracked(ctx, "KING", w * 0.83, h * 0.5, 3);
    ctx.font = `600 90px ${sans}`;
    tracked(ctx, "PARFUM", w / 2, h * 0.77, 3);
    ctx.font = `600 46px ${sans}`;
    tracked(ctx, "3.4FL.OZ.", w * 0.19, h * 0.86, 1);
    tracked(ctx, "100ML", w * 0.87, h * 0.86, 1);
  });
  wrap(k, group, R + 0.003, 1.15, 0.376, print(k, name), TAU * 0.226);

  // Cuello oscuro y tapa de cobre con labio.
  cyl(k, group, 0.2, 0.16, gloss(k, "#141012"), 2.06);
  lathe(
    k,
    group,
    [
      [0, 0],
      [0.285, 0, 0.015],
      [0.285, 0.5],
      [0.335, 0.505, 0.012],
      [0.335, 0.6, 0.02],
      [0, 0.605],
    ],
    copper,
    2.12,
  );

  return { group, height: 2.725 };
}

/* ══════════════════════════════ 5 · Eros ══════════════════════════════ */

/** Una vuelta de greca por unidad, como trazo continuo (para ensanchar). */
function meander(
  path: Path2D,
  x: number,
  y: number,
  length: number,
  size: number,
  angle: number,
  count: number,
) {
  const u = length / count;
  const turn: [number, number][] = [
    [0, 1],
    [0, 0],
    [0.76, 0],
    [0.76, 0.68],
    [0.28, 0.68],
    [0.28, 0.34],
    [0.52, 0.34],
  ];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i < count; i += 1) {
    turn.forEach(([a, b], step) => {
      const px = (i + a) * u;
      const py = b * size;
      const gx = x + px * cos - py * sin;
      const gy = y + px * sin + py * cos;
      if (step) path.lineTo(gx, gy);
      else path.moveTo(gx, gy);
    });
  }
}

function curve(points: number[]) {
  const path = new Path2D();
  path.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 6) {
    path.bezierCurveTo(
      points[i],
      points[i + 1],
      points[i + 2],
      points[i + 3],
      points[i + 4],
      points[i + 5],
    );
  }
  return path;
}

/** Bulto suave (elipse con cúspide) en un mapa de alturas. */
function dome(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  high: number,
  low = 0,
  composite: GlobalCompositeOperation = "lighten",
  turn = 0,
) {
  ctx.save();
  ctx.globalCompositeOperation = composite;
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.scale(rx, ry);
  const fill = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    fill.addColorStop(t, gray(low + (high - low) * Math.sqrt(1 - t * t)));
  }
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/**
 * Cabeza de Medusa como mapa de alturas, centrada en (0, 0) y de ±150 de
 * ancho: alas, melena en mechones, rostro y las serpientes anudadas abajo.
 */
function medusa(ctx: CanvasRenderingContext2D) {
  const both = (points: number[], width: number, low: number, high: number) => {
    cord(ctx, curve(points), width, low, high);
    cord(ctx, curve(points.map((v, i) => (i % 2 ? v : -v))), width, low, high);
  };
  dome(ctx, 0, -14, 96, 104, 0.52, 0.3);
  // Alas: tres plumas por lado que caen hacia afuera.
  both([40, -66, 88, -98, 138, -72, 150, 6], 26, 0.3, 0.74);
  both([44, -50, 86, -74, 120, -52, 134, 0], 22, 0.3, 0.68);
  both([48, -36, 80, -52, 104, -36, 114, -2], 18, 0.3, 0.64);
  // Melena: mechones altos que se abren desde la frente.
  both([4, -58, 14, -112, 58, -112, 50, -62], 25, 0.36, 0.88);
  both([18, -46, 34, -94, 82, -88, 66, -34], 23, 0.36, 0.84);
  both([10, -84, 22, -124, 52, -116, 62, -92], 18, 0.36, 0.8);
  both([34, -40, 66, -66, 92, -36, 70, -6], 22, 0.36, 0.8);
  cord(ctx, curve([-10, -54, -22, -104, 20, -122, 14, -70]), 20, 0.4, 0.94);
  // Rizos laterales.
  both([56, -20, 98, -14, 104, 34, 74, 34], 20, 0.32, 0.78);
  both([62, 6, 88, 34, 92, 72, 58, 62], 19, 0.32, 0.76);
  both([50, 26, 70, 52, 66, 86, 44, 78], 16, 0.32, 0.72);
  // Serpientes: lazos bajo la mandíbula y nudo en el mentón.
  both([44, 70, 104, 74, 100, 128, 70, 118], 15, 0.3, 0.76);
  both([70, 118, 50, 108, 52, 92, 26, 96], 14, 0.3, 0.72);
  cord(ctx, curve([-28, 96, -10, 114, 10, 114, 28, 96]), 13, 0.3, 0.72);
  // Rostro.
  dome(ctx, 0, 18, 49, 76, 0.86, 0.34, "source-over");
  dome(ctx, 0, -20, 38, 26, 0.92, 0.7);
  dome(ctx, 0, 76, 17, 14, 0.9, 0.62);
  both([22, 42, 26, 46, 28, 52, 24, 58], 16, 0.6, 0.84);
  // Cuencas hundidas, cejas, párpados, nariz y boca.
  for (const side of [-1, 1]) {
    dome(ctx, side * 20, 8, 15, 9, 0.5, 0.78, "darken");
    dome(ctx, side * 20, 9, 9, 5, 0.82, 0.62);
  }
  both([7, -2, 14, -12, 28, -12, 38, 2], 6, 0.8, 1);
  cord(ctx, curve([0, -4, -1, 10, -1, 22, 0, 34]), 12, 0.8, 1);
  dome(ctx, 0, 36, 12, 7, 1, 0.78);
  dome(ctx, 0, 47, 15, 3.5, 0.52, 0.76, "darken");
  dome(ctx, 0, 53, 15, 4.5, 0.98, 0.74);
  dome(ctx, 0, 60, 13, 5, 0.95, 0.74);
  cord(ctx, curve([-14, 56, -6, 58, 6, 58, 14, 56]), 2, 0.4, 0.4, 2);
}

function eros(k: BottleKit): Built {
  const group = new THREE.Group();
  const W = 1.5;
  const H = 1.5;
  const D = 0.5;
  const S = 1024;
  const gold = metal(k, "#dcb055", 0.2);
  const MX = 0.5;
  const MY = 0.425; // centro de la Medusa, desde arriba
  const MS = 1.52; // escala de la Medusa en la cara

  const face = relief(
    k,
    S,
    S,
    5.5,
    (ctx, w, h) => {
      ctx.fillStyle = gray(0.3);
      ctx.fillRect(0, 0, w, h);
      // Greca de cinco nervaduras paralelas, como en el molde del frasco.
      const ridges = (path: Path2D, bands: [number, number][]) => {
        ctx.lineJoin = "miter";
        ctx.lineCap = "butt";
        for (const [width, level] of bands) {
          ctx.strokeStyle = gray(level);
          ctx.lineWidth = width;
          ctx.stroke(path);
        }
      };
      const frame = (inset: number, size: number, count: number) => {
        const path = new Path2D();
        const len = w - inset * 2;
        meander(path, inset, inset, len, size, 0, count);
        meander(path, w - inset, inset, len, size, Math.PI / 2, count);
        meander(path, w - inset, h - inset, len, size, Math.PI, count);
        meander(path, inset, h - inset, len, size, -Math.PI / 2, count);
        return path;
      };
      // Panel interior: laberinto más fino detrás de la cabeza.
      ridges(frame(224, 128, 3), [
        [31, 0.62],
        [21, 0.26],
        [11, 0.6],
      ]);
      ridges(frame(372, 120, 2), [
        [31, 0.62],
        [21, 0.26],
        [11, 0.6],
      ]);
      const inner = new Path2D();
      inner.rect(204, 204, w - 408, h - 408);
      ridges(inner, [
        [14, 0.12],
        [5, 0.5],
      ]);
      ridges(frame(44, 138, 4), [
        [44, 0.86],
        [34, 0.32],
        [24, 0.86],
        [14, 0.32],
        [5, 0.86],
      ]);
      const outer = new Path2D();
      outer.rect(9, 9, w - 18, h - 18);
      ridges(outer, [[12, 0.8]]);
      // Placa lisa para la tipografía.
      ctx.fillStyle = gray(0.42);
      ctx.fillRect(w / 2 - 164, 684, 328, 132);
      ctx.save();
      ctx.translate(w * MX, h * MY);
      ctx.scale(MS, MS);
      medusa(ctx);
      ctx.restore();
    },
    1,
  );

  const paintFace = k.tex(S, S, (ctx, w, h, { serif, geometric }) => {
    const glow = ctx.createRadialGradient(
      w / 2,
      h * 0.46,
      w * 0.06,
      w / 2,
      h / 2,
      w * 0.74,
    );
    glow.addColorStop(0, "#23a5b2");
    glow.addColorStop(0.5, "#0f7888");
    glow.addColorStop(1, "#052f3d");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 0.72;
    ctx.globalCompositeOperation = "overlay";
    ctx.drawImage(face.height, 0, 0);
    ctx.globalCompositeOperation = "soft-light";
    ctx.drawImage(face.height, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    centered(ctx);
    ctx.shadowColor = "rgba(2,44,54,0.8)";
    ctx.shadowOffsetY = 2;
    ctx.shadowBlur = 3;
    ctx.fillStyle = "#f4d684";
    ctx.font = `700 60px ${serif}`;
    tracked(ctx, "VERSACE", w / 2, 716, 0);
    ctx.font = `600 44px ${geometric}`;
    tracked(ctx, "EROS", w / 2, 762, 8);
    ctx.font = `700 25px ${geometric}`;
    tracked(ctx, "EAU DE TOILETTE", w / 2, 799, 3);
  });
  const front = gloss(k, "#ffffff", {
    map: paintFace,
    normalMap: face.normal,
    emissive: "#ffffff",
    emissiveMap: paintFace,
    emissiveIntensity: 0.22,
    roughness: 0.16,
  });
  const edge = tinted(k, "#0a6d7c", "#033240", { glow: 0.7, curve: 1.2 });

  // Bloque cuadrado; el lomo superior sube apenas hacia el cuello.
  slab(
    k,
    group,
    [
      [-W / 2, 0, 0.035],
      [W / 2, 0, 0.035],
      [W / 2, H, 0.035],
      [0.22, H + 0.032],
      [-0.22, H + 0.032],
      [-W / 2, H, 0.035],
    ],
    D,
    0.03,
    edge,
  );
  const inset = 0.045;
  for (const turn of [0, Math.PI]) {
    // Caras: la Medusa se levanta en geometría, la greca va en las normales.
    const plate = new THREE.PlaneGeometry(W - inset, H - inset, 72, 72);
    const position = plate.attributes.position;
    const uv = plate.attributes.uv;
    for (let i = 0; i < position.count; i += 1) {
      const u = uv.getX(i);
      const v = uv.getY(i);
      const dx = (u - MX) / 0.245;
      const dy = (v - (1 - MY)) / 0.21;
      const mask = Math.max(0, 1 - (dx * dx + dy * dy) ** 2);
      position.setZ(i, mask * face.sample(u, v) * 0.085);
    }
    const holder = new THREE.Group();
    holder.rotation.y = turn;
    holder.position.y = H / 2;
    group.add(holder);
    add(k, holder, plate, front, 0, 0, D / 2 + 0.002);
  }

  // Cuello dorado, tapa azul metalizada y la Medusa de oro encima.
  const neck = H + 0.03;
  cyl(k, group, 0.172, 0.05, gold, neck);
  cyl(k, group, 0.228, 0.41, metal(k, "#0f5f96", 0.2), neck + 0.045);
  cyl(k, group, 0.23, 0.04, gold, neck + 0.455);
  const crest = relief(
    k,
    256,
    256,
    5,
    (ctx, w, h) => {
      ctx.fillStyle = gray(0.3);
      ctx.fillRect(0, 0, w, h);
      ctx.translate(w / 2, h / 2);
      ctx.scale(0.82, 0.82);
      medusa(ctx);
    },
    1,
  );
  const medallion = surface(
    k,
    group,
    steps(48),
    steps(18),
    (u, v) => {
      const a = u * TAU;
      const r = v * 0.198;
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      const bump = crest.sample(0.5 + x / 0.42, 0.5 - z / 0.42);
      return [x, 0.07 * (1 - v * v) + bump * 0.05 * (1 - v ** 4), z];
    },
    gold,
    1.2,
  );
  medallion.position.y = neck + 0.488;
  gold.side = THREE.DoubleSide;

  return { group, height: neck + 0.6 };
}

/* ═══════════════════════════ 6 · Armani Code ═══════════════════════════ */

function armaniCode(k: BottleKit): Built {
  const group = new THREE.Group();
  const R = 0.5;
  const H = 1.76;
  const black = gloss(k, "#060607", { roughness: 0.05 });

  lathe(
    k,
    group,
    [
      [0, 0],
      [R - 0.035, 0, 0.03],
      [R, 0.045, 0.03],
      [R, H],
      [0, H],
    ],
    black,
  );
  // Fondo grueso: el vidrio se aclara apenas por debajo del jugo.
  const foot = k.tex(16, 128, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, "rgba(120,118,124,0)");
    fade.addColorStop(0.12, "rgba(120,118,124,0.34)");
    fade.addColorStop(1, "rgba(120,118,124,0.05)");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  });
  wrap(k, group, R + 0.001, 0.22, 0.05, print(k, foot), Math.PI * 0.8, 1);
  // Hombro plateado: un disco pulido que asoma alrededor de la tapa.
  cyl(k, group, R + 0.003, 0.036, metal(k, "#f1f1f3", 0.12), H, 0.01);
  const capY = H + 0.034;
  lathe(
    k,
    group,
    [
      [0, 0],
      [0.36, 0],
      [0.36, 0.69, 0.03],
      [0, 0.7],
    ],
    black,
    capY,
  );
  // Monograma grabado en el tope.
  const seal = k.tex(256, 256, (ctx, w) => {
    ctx.strokeStyle = "rgba(190,190,196,0.8)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(w / 2, w / 2, 104, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 5; i += 1) {
      const half = 78 - i * 14;
      ctx.beginPath();
      ctx.moveTo(w / 2 - half, 92 + i * 17);
      ctx.lineTo(w / 2 + half, 92 + i * 17);
      ctx.stroke();
    }
  });
  const crown = plane(
    k,
    group,
    0.26,
    0.26,
    print(k, seal, 0.7),
    0,
    capY + 0.703,
    0,
  );
  crown.rotation.x = -Math.PI / 2;

  const label = k.tex(1024, 640, (ctx, w, h, { serif }) => {
    centered(ctx);
    ctx.fillStyle = "#f8f6f2";
    const didone = `Didot, "Bodoni 72", "Bodoni MT", "Bodoni Moda", ${serif}`;
    ctx.font = `500 236px ${didone}`;
    ctx.fillText("ARMANI", w / 2, 132, 960);
    ctx.font = `500 236px ${didone}`;
    ctx.fillText("code", w / 2, 348, 620);
    ctx.font = `500 88px ${didone}`;
    ctx.fillText("EAU DE TOILETTE", w / 2, 560, 820);
  });
  wrap(k, group, R + 0.003, 0.35, 0.34, print(k, label), 1.06);

  return { group, height: capY + 0.7 };
}

/* ═════════════════════════ 7 · Wanted by Night ═════════════════════════ */

function wantedByNight(k: BottleKit): Built {
  const group = new THREE.Group();
  const R = 0.5;
  const gun = metal(k, "#87868d", 0.22);
  const silver = metal(k, "#e2e2e5", 0.2);

  // Fondo ahumado con AZZARO en relieve, jugo ámbar y su pared de vidrio.
  const letters = relief(
    k,
    2048,
    128,
    6,
    (ctx, w, h) => {
      ctx.fillStyle = gray(0.2);
      ctx.fillRect(0, 0, w, h);
      centered(ctx);
      ctx.fillStyle = gray(0.95);
      ctx.font = `700 92px Futura, "Avenir Next", "Century Gothic", Arial, sans-serif`;
      for (const x of [w * 0.5, 0, w]) tracked(ctx, "AZZARO", x, h / 2 + 6, 92);
    },
    2,
  );
  const smoked = tinted(k, "#33200f", "#120b07", { glow: 0.35, curve: 1.2 });
  lathe(
    k,
    group,
    [
      [0, 0],
      [R - 0.05, 0, 0.03],
      [R - 0.012, 0.05],
      [R - 0.012, 0.25],
      [0, 0.25],
    ],
    smoked,
  );
  const plinth = gloss(k, "#2a1c12", { normalMap: letters.normal });
  wrap(k, group, R - 0.008, 0.15, 0.045, plinth, TAU, 0);
  const raised = k.tex(2048, 128, (ctx, w, h) => {
    ctx.globalAlpha = 0.55;
    centered(ctx);
    ctx.fillStyle = "#d8c9b4";
    ctx.font = `700 92px Futura, "Avenir Next", "Century Gothic", Arial, sans-serif`;
    for (const x of [w * 0.5, 0, w]) tracked(ctx, "AZZARO", x, h / 2 + 6, 92);
    ctx.globalAlpha = 1;
  });
  wrap(k, group, R - 0.006, 0.15, 0.045, print(k, raised));
  cyl(
    k,
    group,
    R - 0.035,
    0.42,
    tinted(k, "#e08a0c", "#5a2703", { curve: 1, glow: 0.85 }),
    0.25,
  );
  cyl(
    k,
    group,
    R,
    0.42,
    tinted(k, "#ffd48a", "#3a1f08", {
      alpha: [0.03, 0.8],
      curve: 2.6,
      glow: 0.1,
      roughness: 0.03,
    }),
    0.25,
    0.01,
    1,
  );

  // Banda moleteada en rombos.
  const knurl = relief(
    k,
    256,
    256,
    3.4,
    (ctx, w, h) => {
      ctx.fillStyle = gray(0.85);
      ctx.fillRect(0, 0, w, h);
      ctx.lineCap = "butt";
      for (const [width, level] of [
        [13, 0.5],
        [5, 0.05],
      ]) {
        ctx.strokeStyle = gray(level);
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let i = -4; i <= 8; i += 1) {
          const x = i * 64;
          ctx.moveTo(x, 0);
          ctx.lineTo(x + w, h);
          ctx.moveTo(x + w, 0);
          ctx.lineTo(x, h);
        }
        ctx.stroke();
      }
    },
    1,
  );
  knurl.normal.wrapS = THREE.RepeatWrapping;
  knurl.normal.wrapT = THREE.RepeatWrapping;
  knurl.normal.repeat.set(11, 1.35);
  cyl(k, group, R + 0.002, 0.035, gun, 0.66);
  wrap(
    k,
    group,
    R + 0.004,
    0.38,
    0.69,
    metal(k, "#7b7a81", 0.28, { normalMap: knurl.normal }),
    TAU,
    0,
  );

  /**
   * Tambor de revólver: seis cucharadas de fondo redondo talladas en la pared.
   * Es una sola superficie (pared, canto y tapa) con el radio mordido.
   */
  const y0 = 1.06;
  const yTop = 1.62;
  const notch = 0.128;
  const bottom = 1.2;
  const pitch = TAU / 6;
  const rows: [number, number][] = [
    ...steps(34).map((t): [number, number] => [R, y0 + t * (yTop - 0.05 - y0)]),
    [R - 0.006, yTop - 0.03],
    [R - 0.02, yTop - 0.012],
    [R - 0.045, yTop],
    [0.44, yTop + 0.004],
    [0.38, yTop + 0.012],
    [0.3, yTop + 0.022],
    [0.19, yTop + 0.034],
  ];
  surface(
    k,
    group,
    steps(270),
    rows.map((_, i) => i / (rows.length - 1)),
    (u, v) => {
      const a = u * TAU;
      const [radius, y] = rows[Math.round(v * (rows.length - 1))];
      const nearest = Math.round(a / pitch) * pitch;
      const x = Math.sin(a - nearest) * radius;
      const z = Math.cos(a - nearest) * radius;
      const below = Math.max(0, bottom + notch - y);
      const cut = notch * notch - below * below;
      // Mínimo suave: el labio de cada cucharada queda redondeado.
      const scoop = R + 0.016 - Math.sqrt(Math.max(0, cut - x * x));
      const blend = Math.max(0, 0.03 - Math.abs(z - scoop)) / 0.03;
      const depth = Math.min(z, scoop) - blend * blend * 0.0075;
      return [
        Math.sin(nearest) * depth + Math.cos(nearest) * x,
        y,
        Math.cos(nearest) * depth - Math.sin(nearest) * x,
      ];
    },
    gun,
    0.95,
  );

  // Recámaras: seis medallas plateadas entre las cucharadas.
  const medal = (radius: number, x: number, y: number, z: number) => {
    const coin = new THREE.Group();
    coin.position.set(x, y, z);
    group.add(coin);
    const face: Corner[] = [
      [0, 0.006],
      [radius * 0.24, 0.004, 0.004],
      [radius * 0.34, 0.017, 0.004],
      [radius * 0.62, 0.012, 0.004],
      [radius * 0.72, 0.022, 0.004],
      [radius * 0.94, 0.02, 0.006],
      [radius, 0.004],
      [radius, -0.03],
    ];
    lathe(k, coin, face.reverse(), silver, 0.012, 0, 40);
    return coin;
  };
  for (let i = 0; i < 6; i += 1) {
    const a = pitch / 2 + i * pitch;
    const coin = medal(0.092, Math.sin(a) * 0.352, yTop, Math.cos(a) * 0.352);
    coin.rotation.set(0.05 * Math.cos(a), 0, -0.05 * Math.sin(a));
  }
  // Cilindro central con la medalla del tope y el triángulo de la A.
  const capTop = yTop + 0.35;
  lathe(
    k,
    group,
    [
      [0, 0],
      [0.212, 0],
      [0.212, 0.33, 0.03],
      [0.178, 0.35, 0.012],
      [0.17, 0.335],
      [0, 0.335],
    ],
    gun,
    yTop + 0.02,
  );
  medal(0.165, 0, capTop, 0);
  const star = slab(
    k,
    group,
    [
      [-0.075, -0.045],
      [0.075, -0.045],
      [0, 0.085],
    ],
    0.014,
    0.004,
    gun,
    [
      [-0.045, -0.028],
      [0.045, -0.028],
      [0, 0.05],
    ],
  );
  star.rotation.x = -Math.PI / 2;
  star.position.y = capTop + 0.036;

  return { group, height: capTop + 0.045 };
}

/* ═══════════════════════ 8 · Kenzo Homme Intense ═══════════════════════ */

function kenzoHomme(k: BottleKit): Built {
  const group = new THREE.Group();
  const R = 0.5;
  // Vidrio azul noche: se enciende donde la luz lo cruza, se cierra al borde.
  const core = tinted(k, "#0b50a6", "#010824", { curve: 0.75, glow: 0.8 });
  const shell = tinted(k, "#06296b", "#01061c", {
    alpha: [0.5, 0.99],
    curve: 0.7,
    glow: 0.4,
    roughness: 0.03,
  });
  // La tapa va vacía: necesita más tinte propio para leerse como azul.
  const hollow = tinted(k, "#06286a", "#01061c", {
    alpha: [0.78, 0.98],
    curve: 1,
    glow: 0.5,
    roughness: 0.03,
  });
  const cane = (h: number): Corner[] => [
    [0, 0],
    [R - 0.025, 0, 0.02],
    [R, 0.03, 0.03],
    [R - 0.028, 0.24, 0.2],
    [R - 0.034, h * 0.55, 0.3],
    [R - 0.012, h - 0.05, 0.06],
    [R - 0.022, h, 0.02],
    [0, h],
  ];

  // Tres tramos de caña: cada uno se inclina apenas sobre el anterior.
  const lowH = 1.12;
  const midH = 1.26;
  const low = new THREE.Group();
  low.rotation.z = 0.02;
  group.add(low);
  cyl(k, low, R - 0.075, lowH - 0.17, core, 0.15, 0.03);
  lathe(k, low, cane(lowH), shell, 0, 1);

  const mid = new THREE.Group();
  mid.position.y = lowH + 0.022;
  mid.rotation.z = 0.028;
  low.add(mid);
  cyl(k, mid, R - 0.075, midH - 0.13, core, 0.03, 0.03);
  lathe(k, mid, cane(midH), shell, 0, 1);
  cyl(k, low, R - 0.05, 0.03, core, lowH - 0.004);

  const cap = new THREE.Group();
  cap.position.y = midH + 0.022;
  cap.rotation.z = 0.03;
  mid.add(cap);
  cyl(k, mid, R - 0.05, 0.03, core, midH - 0.004);
  // Pulverizador: silueta oscura a través de la tapa.
  const pump = gloss(k, "#030a24", { roughness: 0.3 });
  lathe(
    k,
    cap,
    [
      [0, 0],
      [0.37, 0],
      [0.36, 0.08, 0.03],
      [0.26, 0.13, 0.05],
      [0.225, 0.24, 0.04],
      [0.22, 0.58, 0.05],
      [0, 0.59],
    ],
    pump,
    0.01,
  );

  // Tapa cortada al sesgo: la cuesta mira un poco hacia quien la ve.
  const capH = 1.03;
  const slopeX = -0.4;
  const slopeZ = -0.3;
  const capRadius = (t: number) => R - 0.02 - 0.028 * Math.min(1, t * 3);
  const ring = (radius: number, y: number, lift: number) => (u: number) => {
    const x = Math.sin(u * TAU) * radius;
    const z = Math.cos(u * TAU) * radius;
    return [x, y + lift * (slopeX * x + slopeZ * z), z] as const;
  };
  const wallRows = 12;
  surface(
    k,
    cap,
    steps(72),
    steps(wallRows),
    (u, v) => ring(capRadius(v), v * capH, v)(u),
    hollow,
    0.7,
  ).renderOrder = 1;
  const rim = tinted(k, "#1c62b8", "#04123f", { glow: 0.5, curve: 1 });
  const lipRows: [number, number][] = [
    [capRadius(1), capH - 0.012],
    [capRadius(1) - 0.008, capH + 0.008],
    [capRadius(1) - 0.04, capH + 0.008],
    [capRadius(1) - 0.05, capH - 0.05],
  ];
  surface(
    k,
    cap,
    steps(72),
    steps(lipRows.length - 1),
    (u, v) => {
      const [radius, y] = lipRows[Math.round(v * (lipRows.length - 1))];
      return ring(radius, y, 1)(u);
    },
    rim,
    0.7,
  );
  // Tapa interior hundida, azul más vivo, con KENZO en relieve.
  const lidRelief = relief(
    k,
    512,
    512,
    6,
    (ctx, w, h) => {
      ctx.fillStyle = gray(0.3);
      ctx.fillRect(0, 0, w, h);
      centered(ctx);
      ctx.fillStyle = gray(1);
      ctx.font = `italic 800 86px Futura, "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
      tracked(ctx, "KENZO", w / 2, h * 0.55, 6);
    },
    2,
  );
  const lidColor = k.tex(512, 512, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, w, h);
    fade.addColorStop(0, "#0d4a94");
    fade.addColorStop(1, "#2a93d8");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
    centered(ctx);
    ctx.fillStyle = "rgba(3,22,66,0.72)";
    ctx.font = `italic 800 86px Futura, "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
    tracked(ctx, "KENZO", w / 2, h * 0.55, 6);
  });
  const lid = new THREE.CircleGeometry(capRadius(1) - 0.045, 64);
  lid.rotateX(-Math.PI / 2);
  const flat = lid.attributes.position;
  for (let i = 0; i < flat.count; i += 1) {
    flat.setY(i, slopeX * flat.getX(i) + slopeZ * flat.getZ(i));
  }
  lid.computeVertexNormals();
  add(
    k,
    cap,
    lid,
    gloss(k, "#ffffff", {
      map: lidColor,
      normalMap: lidRelief.normal,
      emissive: "#ffffff",
      emissiveMap: lidColor,
      emissiveIntensity: 0.3,
    }),
    0,
    capH - 0.045,
  );

  return { group, height: lowH + midH + capH + 0.24 };
}

/* ═════════════════════ 9 · Spicebomb Night Vision ═════════════════════ */

function spicebomb(k: BottleKit): Built {
  const group = new THREE.Group();
  const black = gloss(k, "#0c0a09", { roughness: 0.06 });
  const satin = matte(k, "#17171a", 0.36, { metalness: 0.45 });
  const R = 0.615;

  // Base cónica: vidrio ahumado que deja pasar un poco de luz abajo.
  lathe(
    k,
    group,
    [
      [0, 0],
      [0.38, 0, 0.03],
      [0.4, 0.035, 0.03],
      [0.565, 0.34, 0.05],
      [0.53, 0.38],
      [0.53, 1.62],
      [0, 1.62],
    ],
    tinted(k, "#1d1613", "#070505", { glow: 0.4, curve: 1.2 }),
  );

  /**
   * Hileras de ocho bloques tallados: cada paso angular es un chaflán, la
   * cara apenas curva y otro chaflán; los filos quedan vivos.
   */
  const pitch = TAU / 8;
  const face = 0.76; // fracción del paso que ocupa la cara
  const us: number[] = [];
  for (let i = 0; i < 8; i += 1) {
    const start = i - 0.5;
    us.push(start, start + 0.03);
    for (let s = 0; s <= 6; s += 1) {
      us.push(start + (1 - face) / 2 + (face * s) / 6);
    }
    us.push(start + 0.97);
  }
  us.push(7.5);
  const blocks = (y: number, h: number, taper: number) => {
    const rows: [number, number][] = [
      [0.5, 0],
      [0.55, 0.012],
      [R - taper, 0.085],
      [R - taper * 0.3, 0.13],
      [R, h - 0.075],
      [0.55, h - 0.012],
      [0.5, h],
    ];
    surface(
      k,
      group,
      us.map((u) => (u + 0.5) / 8),
      steps(rows.length - 1),
      (u, v) => {
        const step = u * 8 - 0.5;
        const local = Math.abs(step - Math.round(step)) * 2; // 0 centro, 1 junta
        const [radius, dy] = rows[Math.round(v * (rows.length - 1))];
        const slope = THREE.MathUtils.clamp((local - face) / (1 - face), 0, 1);
        const groove = THREE.MathUtils.lerp(
          radius,
          Math.min(radius, 0.5),
          slope,
        );
        // Cara más plana que el cilindro que la contiene.
        const a = step * pitch;
        const chord = Math.min(local, face) * (pitch / 2);
        const flat = Math.cos((face * pitch) / 2) / Math.cos(chord);
        const r = groove * THREE.MathUtils.lerp(1, flat, 0.72);
        return [Math.sin(a) * r, y + dy, Math.cos(a) * r];
      },
      black,
      0.3,
    );
  };
  blocks(0.33, 0.42, 0.03);
  blocks(1.17, 0.42, 0);

  // Banda verde metalizada con la tipografía.
  const band = k.tex(2048, 256, (ctx, w, h, { geometric, sans }) => {
    const fill = ctx.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 4; i += 1) {
      fill.addColorStop(i / 4, "#0a5a27");
      if (i < 4) {
        fill.addColorStop((i + 0.36) / 4, "#1c8f43");
        fill.addColorStop((i + 0.5) / 4, "#2ea556");
        fill.addColorStop((i + 0.64) / 4, "#1c8f43");
      }
    }
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, w, h);
    centered(ctx);
    ctx.fillStyle = "#f0f5ef";
    const cx = w / 2;
    ctx.font = `400 70px ${geometric}`;
    ctx.fillText("SPICEBOMB", cx, 54, 352);
    ctx.font = `400 50px ${geometric}`;
    ctx.fillText("NIGHT VISION", cx, 118, 304);
    ctx.font = `400 54px ${geometric}`;
    tracked(ctx, "VIKTOR", cx - 104, 174, 0);
    tracked(ctx, "ROLF", cx + 112, 174, 0);
    ctx.font = `400 33px ${sans}`;
    ctx.fillText("&", cx + 26, 175);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#f0f5ef";
    ctx.beginPath();
    ctx.arc(cx + 26, 173, 21, 0, TAU);
    ctx.stroke();
    ctx.font = `400 28px ${sans}`;
    tracked(ctx, "EAU DE PARFUM", cx, 226, 1);
  });
  lathe(
    k,
    group,
    [
      [0.54, 0],
      [0.588, 0, 0.008],
      [0.588, 0.34, 0.008],
      [0.54, 0.34],
    ],
    black,
    0.79,
  );
  wrap(
    k,
    group,
    0.591,
    0.325,
    0.797,
    metal(k, "#ffffff", 0.3, { map: band, metalness: 0.5 }),
    TAU,
    0,
  );

  // Hombro: plato, collar, cuello y pulverizador satinados.
  lathe(
    k,
    group,
    [
      [0, 0],
      [0.545, 0],
      [0.57, 0.02, 0.012],
      [0.57, 0.105, 0.02],
      [0.43, 0.125, 0.01],
      [0.425, 0.31, 0.03],
      [0.27, 0.325, 0.01],
      [0.265, 0.385, 0.012],
      [0.222, 0.392],
      [0.222, 0.635, 0.018],
      [0, 0.64],
    ],
    satin,
    1.585,
  );
  const nozzle = add(
    k,
    group,
    new THREE.CylinderGeometry(0.034, 0.034, 0.012, 24),
    metal(k, "#c9c9cc", 0.35),
    0,
    2.175,
    0.221,
  );
  nozzle.rotation.x = Math.PI / 2;

  // Cadena y sello de lacre V&R.
  const link = new THREE.TorusGeometry(0.046, 0.014, 10, 24);
  const links: [number, number, number, number][] = [
    [0.3, 1.95, 0.1, 0.4],
    [0.375, 1.945, 0.15, 1.5],
    [0.45, 1.94, 0.2, 0.3],
    [0.53, 1.93, 0.24, 1.3],
  ];
  for (const [x, y, z, turn] of links) {
    add(k, group, link, satin, x, y, z).rotation.set(0.3, turn, 0);
  }
  const charm = new THREE.Group();
  charm.position.set(0.68, 1.77, 0.32);
  charm.rotation.set(-0.08, 0.3, -0.24);
  group.add(charm);
  add(
    k,
    charm,
    new THREE.TorusGeometry(0.075, 0.017, 12, 32),
    satin,
    -0.1,
    0.2,
    -0.01,
  );
  const wax: Corner[] = Array.from({ length: 40 }, (_, i) => {
    const a = (i / 40) * TAU;
    const r =
      0.178 + 0.012 * Math.sin(a * 5 + 0.6) + 0.009 * Math.sin(a * 3 + 2);
    return [Math.cos(a) * r, Math.sin(a) * r * 1.04];
  });
  slab(k, charm, wax, 0.075, 0.03, gloss(k, "#131315", { roughness: 0.3 }));
  const stamp = relief(
    k,
    256,
    256,
    6,
    (ctx, w, h) => {
      ctx.fillStyle = gray(0.3);
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = gray(0.95);
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 118, 0, TAU);
      ctx.stroke();
      centered(ctx);
      ctx.fillStyle = gray(1);
      ctx.font = `700 92px "Helvetica Neue", Arial, sans-serif`;
      ctx.fillText("V&R", w / 2, h / 2 + 6, 196);
    },
    2,
  );
  const stampInk = k.tex(256, 256, (ctx, w, h, { sans }) => {
    ctx.fillStyle = "#26262a";
    ctx.fillRect(0, 0, w, h);
    centered(ctx);
    ctx.fillStyle = "#8d8d93";
    ctx.font = `700 92px ${sans}`;
    ctx.fillText("V&R", w / 2, h / 2 + 6, 196);
  });
  add(
    k,
    charm,
    new THREE.CircleGeometry(0.138, 48),
    matte(k, "#ffffff", 0.34, {
      map: stampInk,
      normalMap: stamp.normal,
      metalness: 0.4,
    }),
    0,
    0,
    0.0385,
  );

  return { group, height: 2.225 };
}

/* ════════════════════════ 10 · Invictus Victory ════════════════════════ */

function invictusVictory(k: BottleKit): Built {
  const group = new THREE.Group();
  const satin = matte(k, "#141416", 0.4, { metalness: 0.4 });

  // Base: disco macizo de vidrio transparente.
  cyl(
    k,
    group,
    0.74,
    0.49,
    crystal(k, { thickness: 0.55, attenuationDistance: 3 }),
    0,
    0.035,
  );
  cyl(k, group, 0.742, 0.49, glassContour(k), 0, 0.035, 1);
  // El canto de atrás, visto a través del disco.
  const rear = tinted(k, "#8b8f92", "#34383b", { glow: 0.5 });
  for (const y of [0.03, 0.46]) {
    const hoop = add(
      k,
      group,
      new THREE.TorusGeometry(0.69, 0.009, 8, 72),
      rear,
      0,
      y,
    );
    hoop.rotation.x = Math.PI / 2;
  }

  /**
   * Cuerpo facetado. El frente es una sola faceta en V, de los hombros al
   * pie; a cada lado, un triángulo la une con el canto. El vidrio es negro
   * arriba y se aclara hacia el pie, como en la foto.
   */
  const yTop = 2.72;
  const yBend = 1.2;
  const yLow = 0.5;
  const half = (z: 1 | -1) => ({
    top: [0.9, yTop, 0.62 * z] as const,
    corner: [1.0, yTop, 0.3 * z] as const,
    shoulder: [1.0, 2.46, 0.2 * z] as const,
    bend: [0.97, yBend, 0.16 * z] as const,
    foot: [0.13, yLow, 0.24 * z] as const,
    heel: [0.36, yLow, 0.09 * z] as const,
  });
  const vertices: number[] = [];
  const colors: number[] = [];
  const tone = (y: number) => {
    const t = THREE.MathUtils.clamp((1.35 - y) / (1.35 - yLow), 0, 1);
    return 0.0035 + 0.3 * t ** 1.9;
  };
  type P = readonly [number, number, number];
  const tri = (a: P, b: P, c: P, lift = 0) => {
    const n = 5; // subdivide para que el degradado siga la altura
    const at = (i: number, j: number): P => {
      const u = i / n;
      const v = j / n;
      return [0, 1, 2].map(
        (d) => a[d] + (b[d] - a[d]) * u + (c[d] - a[d]) * v,
      ) as unknown as P;
    };
    const push = (p: P) => {
      const shade =
        tone(p[1]) + lift * THREE.MathUtils.clamp(2.5 - p[1], 0, 1.6);
      vertices.push(...p);
      colors.push(shade, shade, shade * 1.02);
    };
    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n - i; j += 1) {
        [at(i, j), at(i + 1, j), at(i, j + 1)].forEach(push);
        if (i + j < n - 1) {
          [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)].forEach(push);
        }
      }
    }
  };
  const flip = ([x, y, z]: P): P => [-x, y, z];
  for (const z of [1, -1] as const) {
    const p = half(z);
    const quadSide = (m: (q: P) => P) => {
      tri(m(p.top), m(p.corner), m(p.shoulder));
      tri(m(p.top), m(p.shoulder), m(p.foot), 0.055);
      tri(m(p.shoulder), m(p.bend), m(p.foot));
      tri(m(p.bend), m(p.heel), m(p.foot));
    };
    quadSide((q) => q);
    quadSide(flip);
    tri(p.top, flip(p.top), p.foot);
    tri(flip(p.top), flip(p.foot), p.foot);
  }
  const a = half(1);
  const b = half(-1);
  for (const m of [(q: P) => q, flip]) {
    tri(m(a.corner), m(b.corner), m(a.shoulder));
    tri(m(b.corner), m(b.shoulder), m(a.shoulder));
    tri(m(a.shoulder), m(b.shoulder), m(a.bend));
    tri(m(b.shoulder), m(b.bend), m(a.bend));
    tri(m(a.bend), m(b.bend), m(a.heel));
    tri(m(b.bend), m(b.heel), m(a.heel));
  }
  const body = new THREE.BufferGeometry();
  body.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  body.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  body.computeVertexNormals();
  add(
    k,
    group,
    body,
    gloss(k, "#ffffff", {
      roughness: 0.06,
      side: THREE.DoubleSide,
      flatShading: true,
      vertexColors: true,
    }),
  );
  // Cuello de vidrio que une el pie con la base.
  lathe(
    k,
    group,
    [
      [0.52, 0.47],
      [0.34, 0.5, 0.04],
      [0.24, 0.58],
    ],
    crystal(k, { thickness: 0.1, side: THREE.DoubleSide }),
  );

  // La V dorada: letra romana en relieve, apoyada sobre la faceta frontal.
  const gold = metal(k, "#f0c05a", 0.24);
  const v = new THREE.Group();
  v.position.set(0, 2.12, 0.545);
  v.rotation.x = -Math.atan((0.62 - 0.24) / (yTop - yLow));
  group.add(v);
  slab(
    k,
    v,
    [
      [-0.37, 0.36],
      [-0.1, 0.36],
      [-0.1, 0.335, 0.01],
      [-0.135, 0.315, 0.02],
      [0.05, -0.19],
      [0.215, 0.315, 0.02],
      [0.14, 0.335, 0.01],
      [0.14, 0.36],
      [0.36, 0.36],
      [0.36, 0.335, 0.01],
      [0.27, 0.315, 0.03],
      [0.02, -0.37, 0.01],
      [-0.02, -0.37, 0.01],
      [-0.31, 0.315, 0.03],
      [-0.37, 0.335, 0.01],
    ],
    0.045,
    0.012,
    gold,
  );

  // Collar: óvalo acanalado, con el pulsador al frente y la copa arriba.
  const collar = new THREE.Group();
  collar.scale.z = 0.72;
  collar.position.y = yTop - 0.03;
  group.add(collar);
  const ribs: Corner[] = [];
  for (let i = 0; i < 8; i += 1) {
    const y = 0.21 + i * 0.056;
    ribs.push(
      [1.045, y],
      [1.045, y + 0.036],
      [1.022, y + 0.041],
      [1.022, y + 0.051],
    );
  }
  lathe(
    k,
    collar,
    [
      [0, 0],
      [1.03, 0],
      [1.05, 0.02, 0.01],
      [1.05, 0.2, 0.01],
      ...ribs,
      [1.05, 0.665, 0.01],
      [1.05, 0.83, 0.03],
      [0.86, 0.865, 0.1],
      [0.7, 0.96, 0.1],
      [0.62, 1.12, 0.05],
      [0.56, 1.155, 0.02],
      [0, 1.16],
    ],
    satin,
  );
  add(
    k,
    group,
    new RoundedBoxGeometry(0.15, 0.42, 0.05, 6, 0.024),
    satin,
    0,
    yTop + 0.4,
    0.752,
  );
  add(
    k,
    group,
    new RoundedBoxGeometry(0.095, 0.35, 0.05, 6, 0.022),
    gloss(k, "#050506"),
    0,
    yTop + 0.4,
    0.758,
  );

  // Asas de trofeo: flejes planos que nacen arriba y vuelven al cuerpo.
  for (const side of [1, -1]) {
    const mirror = (points: Corner[]) =>
      (side > 0
        ? points
        : points.map(([x, y, r]) => [-x, y, r]).reverse()) as Corner[];
    slab(
      k,
      group,
      mirror([
        [0.96, 3.56],
        [0.93, 3.68, 0.05],
        [0.93, 3.85, 0.03],
        [1.29, 3.85, 0.04],
        [1.34, 3.79, 0.04],
        [1.335, 3.3, 0.3],
        [1.29, 2.65, 0.3],
        [1.2, 2.15, 0.2],
        [1.04, 1.76, 0.05],
        [0.97, 1.8],
        [0.97, 2.7],
        [1.0, 3.5],
      ]),
      0.24,
      0.022,
      satin,
      mirror([
        [1.075, 3.72, 0.03],
        [1.2, 3.72, 0.03],
        [1.205, 3.3, 0.3],
        [1.17, 2.7, 0.3],
        [1.11, 2.26, 0.1],
        [1.035, 2.08, 0.03],
        [1.02, 2.4, 0.1],
        [1.065, 3.0, 0.1],
      ]),
    );
  }

  return { group, height: 3.85 };
}

/* ───────────────────────────── registro ───────────────────────────── */

const BOTTLES: Record<
  PerfumeId,
  { build: (k: BottleKit) => Built; shelfHeight: number }
> = {
  "stronger-with-you-powerfully": { build: strongerWithYou, shelfHeight: 2.0 },
  "odyssey-mandarin-sky": { build: mandarinSky, shelfHeight: 2.0 },
  khamrah: { build: khamrah, shelfHeight: 1.92 },
  "bharara-king": { build: bhararaKing, shelfHeight: 2.15 },
  eros: { build: eros, shelfHeight: 2.05 },
  "armani-code": { build: armaniCode, shelfHeight: 2.2 },
  "wanted-by-night": { build: wantedByNight, shelfHeight: 1.98 },
  "kenzo-homme-intense": { build: kenzoHomme, shelfHeight: 2.45 },
  "spicebomb-night-vision": { build: spicebomb, shelfHeight: 2.0 },
  "invictus-victory": { build: invictusVictory, shelfHeight: 2.15 },
};

/** Frasco listo para el estante: base en y = 0, eje en x = 0. */
export function buildBottle(id: PerfumeId, kit: BottleKit) {
  const { build, shelfHeight } = BOTTLES[id];
  const { group, height } = build(kit);
  group.scale.setScalar(shelfHeight / height);
  const holder = new THREE.Group();
  holder.add(group);
  return holder;
}
