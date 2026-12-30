// Skeletons for both hands, in each artwork's own viewBox units. The art files
// are only read: points and glyphs are weighted to these bones at runtime.

export type Vec = readonly [number, number];
export type Affine = [number, number, number, number, number, number];
export type Weights = [number, number][];
export type Angles = Record<string, number>;

interface Bone { name: string; parent: string | null; a: Vec; b: Vec; reach: number }

export interface Rig {
  tip: Vec;
  bones: Bone[];
  names: string[];
  joints: Record<string, { parent: string | null; pivot: Vec }>;
}

export interface Solved { matrices: Affine[]; angles: number[] }

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const ease = (a: number, b: number, t: number) => {
  const x = clamp((t - a) / (b - a));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

const bone = (name: string, parent: string | null, a: Vec, b: Vec, reach: number): Bone => ({ name, parent, a, b, reach });
const chain = (name: string, points: Vec[], parent: string, reach: number) =>
  points.slice(1).map((end, i) => bone(name + i, i ? name + (i - 1) : parent, points[i], end, reach));

function rig(tip: Vec, bones: Bone[], pivots: { arm: Vec; hand: Vec }): Rig {
  const names = [...new Set(bones.map((b) => b.name))];
  const joints: Rig['joints'] = {};
  for (const b of bones) {
    joints[b.name] ??= { parent: b.parent, pivot: b.a };
  }
  joints.arm.pivot = pivots.arm;
  joints.hand.pivot = pivots.hand;
  return { tip, bones, names, joints };
}

export const CHARCOAL_RIG = rig([661, 172], [
  bone('arm', null, [-500, 420], [215, 100], 70),
  bone('arm', null, [-500, 640], [120, 260], 60),
  bone('hand', 'arm', [230, 100], [470, 60], 62),
  bone('hand', 'arm', [260, 120], [420, 145], 48),
  ...chain('index', [[478, 62], [576, 100], [619, 140], [661, 172]], 'hand', 17),
  ...chain('middle', [[495, 103], [548, 142], [578, 188], [603, 227]], 'hand', 13),
  ...chain('ring', [[470, 122], [528, 160], [552, 196], [574, 230]], 'hand', 12),
  ...chain('thumb', [[340, 140], [432, 166], [490, 195], [522, 217]], 'hand', 22),
  ...chain('pinky', [[466, 185], [468, 215], [478, 240]], 'hand', 9),
], { arm: [-200, 260], hand: [230, 100] });

export const ASCII_RIG = rig([11, 199], [
  bone('arm', null, [1200, -180], [450, 150], 110),
  bone('hand', 'arm', [430, 155], [230, 170], 52),
  bone('hand', 'arm', [440, 200], [300, 215], 36),
  ...chain('index', [[190, 172], [108, 178], [55, 190], [11, 199]], 'hand', 20),
  ...chain('middle', [[196, 208], [170, 262], [168, 315], [174, 368]], 'hand', 22),
  ...chain('ring', [[268, 218], [255, 270], [250, 310], [255, 350]], 'hand', 20),
  ...chain('thumb', [[385, 205], [345, 245], [305, 285]], 'hand', 26),
], { arm: [800, 0], hand: [430, 160] });

function distanceToBone(b: Bone, x: number, y: number) {
  const dx = b.b[0] - b.a[0];
  const dy = b.b[1] - b.a[1];
  const u = clamp(((x - b.a[0]) * dx + (y - b.a[1]) * dy) / (dx * dx + dy * dy));
  return Math.hypot(x - b.a[0] - u * dx, y - b.a[1] - u * dy);
}

export function weigh(r: Rig, x: number, y: number): Weights {
  const best: Record<string, number> = {};
  for (const b of r.bones) {
    const w = 1 / Math.pow(distanceToBone(b, x, y) / b.reach + 0.22, 7);
    if (!(best[b.name] > w)) best[b.name] = w;
  }
  const top = Object.entries(best).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const sum = top.reduce((total, [, w]) => total + w, 0);
  return top.map(([n, w]) => [r.names.indexOf(n), w / sum] as [number, number]).filter(([, w]) => w > 0.004);
}

const multiply = (m: Affine, n: Affine): Affine => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];

const rotateAbout = (a: number, [px, py]: Vec): Affine => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c, s, -s, c, px - c * px + s * py, py - s * px - c * py];
};

export function solve(r: Rig, degrees: Angles): Solved {
  const matrices: Record<string, Affine> = {};
  const angles: Record<string, number> = {};
  for (const name of r.names) {
    const { parent, pivot } = r.joints[name];
    const a = ((degrees[name] ?? 0) * Math.PI) / 180;
    matrices[name] = parent ? multiply(matrices[parent], rotateAbout(a, pivot)) : rotateAbout(a, pivot);
    angles[name] = (parent ? angles[parent] : 0) + a;
  }
  return { matrices: r.names.map((n) => matrices[n]), angles: r.names.map((n) => angles[n]) };
}

export function skin(s: Solved, w: Weights, x: number, y: number): [number, number, number] {
  let outX = 0;
  let outY = 0;
  let angle = 0;
  for (const [i, k] of w) {
    const m = s.matrices[i];
    outX += k * (m[0] * x + m[2] * y + m[4]);
    outY += k * (m[1] * x + m[3] * y + m[5]);
    angle += k * s.angles[i];
  }
  return [outX, outY, angle];
}
