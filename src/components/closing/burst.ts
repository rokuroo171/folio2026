// The burst: the charcoal front loosens into ash and blows past the viewer,
// opening an irregular hole that reveals the studio underneath.

export const BURST_DUR = 1.42;
const GRAIN_LIFE = 1.3;
const HOLE_POW = 1.55;
const TAU = Math.PI * 2;

// Mostly charcoal tones, a few bone flecks, and a trace of ember warmth.
const TONES = [
  '#1c1a18',
  '#262421',
  '#322f2c',
  '#423e3a',
  '#56524c',
  '#6f6a63',
  '#9a958c',
  '#d6d0c5',
  '#e0603f',
  '#b0302f',
];
const TONE_CUTS = [0.32, 0.56, 0.73, 0.85, 0.925, 0.965, 0.985, 0.994, 0.998, 1.0];
const ASH_TONES = 8;

let grainTile: HTMLCanvasElement | null = null;
let frontCache: { key: string; canvas: HTMLCanvasElement } | null = null;

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOut = (u: number) => 1 - Math.pow(1 - u, 3);

function pickTone(r: number) {
  for (let i = 0; i < TONE_CUTS.length; i++) if (r < TONE_CUTS[i]) return i;
  return 0;
}

function makeGrainTile(): HTMLCanvasElement {
  if (grainTile) return grainTile;
  const tile = document.createElement('canvas');
  tile.width = 256;
  tile.height = 256;
  const c = tile.getContext('2d');
  if (!c) return tile;
  c.fillStyle = '#0e0e0d';
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1700; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const s = 0.5 + Math.random() * 1.3;
    if (Math.random() < 0.62) {
      c.fillStyle = `rgba(241, 238, 231, ${(0.015 + Math.random() * 0.05).toFixed(3)})`;
    } else {
      c.fillStyle = `rgba(0, 0, 0, ${(0.12 + Math.random() * 0.3).toFixed(3)})`;
    }
    c.fillRect(x, y, s, s);
  }
  grainTile = tile;
  return tile;
}

function makeFront(W: number, H: number, dpr: number): HTMLCanvasElement {
  const key = `${W}x${H}@${dpr}`;
  if (frontCache && frontCache.key === key) return frontCache.canvas;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const c = canvas.getContext('2d');
  if (c) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pattern = c.createPattern(makeGrainTile(), 'repeat');
    c.fillStyle = pattern ?? '#0e0e0d';
    c.fillRect(0, 0, W, H);
  }
  frontCache = { key, canvas };
  return canvas;
}

export function warmBurst() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  makeFront(W, H, dpr);
}

function holePath(cx: number, cy: number, R: number, t: number): Path2D {
  const p = new Path2D();
  const n = 96;
  for (let i = 0; i < n; i++) {
    const th = (i / n) * TAU;
    const r =
      R *
      (1 +
        0.085 * Math.sin(3 * th + 1.1 + 0.9 * t) +
        0.06 * Math.sin(5 * th - 0.6 - 1.4 * t) +
        0.045 * Math.sin(8 * th + 2.0 + 2.1 * t) +
        0.03 * Math.sin(13 * th + 0.3 - 1.7 * t) +
        0.018 * Math.sin(21 * th + 4.0 * t));
    const x = cx + Math.cos(th) * r;
    const y = cy + Math.sin(th) * r;
    if (i === 0) p.moveTo(x, y);
    else p.lineTo(x, y);
  }
  p.closePath();
  return p;
}

export interface BurstOptions {
  ringDelay?: number;
}

export interface Burst {
  frame: (tb: number) => void;
  destroy: () => void;
}

export function createBurst(
  canvas: HTMLCanvasElement,
  cx: number,
  cy: number,
  coarse: boolean,
  options: BurstOptions = {},
): Burst {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d', { alpha: true });

  const ringDelay = options.ringDelay ?? 0;
  const count = coarse ? 2200 : 3600;
  const x0 = new Float32Array(count);
  const y0 = new Float32Array(count);
  const ang = new Float32Array(count);
  const dist = new Float32Array(count);
  const t0 = new Float32Array(count);
  const vel = new Float32Array(count);
  const tang = new Float32Array(count);
  const size = new Float32Array(count);
  const aspect = new Float32Array(count);
  const phase = new Float32Array(count);
  const byTone: number[][] = TONES.map(() => []);

  let Rmax = 0;
  for (const [px, py] of [
    [0, 0],
    [W, 0],
    [0, H],
    [W, H],
  ]) {
    Rmax = Math.max(Rmax, Math.hypot(px - cx, py - cy));
  }
  Rmax += 160;
  const maxDim = Math.max(W, H);

  for (let i = 0; i < count; i++) {
    const px = Math.random() * W;
    const py = Math.random() * H;
    const dx = px - cx;
    const dy = py - cy;
    const d = Math.hypot(dx, dy);
    x0[i] = px;
    y0[i] = py;
    ang[i] = Math.atan2(dy, dx);
    dist[i] = d;
    const dAct = d * (0.84 + Math.random() * 0.26);
    t0[i] = BURST_DUR * Math.pow(clamp(dAct / Rmax, 0, 1), 1 / HOLE_POW);
    vel[i] = 110 + 940 * Math.pow(Math.random(), 2.3);
    tang[i] = (Math.random() - 0.5) * 230;
    size[i] = 0.5 + Math.random() * 1.15;
    aspect[i] = 0.55 + Math.random() * 0.8;
    phase[i] = Math.random() * TAU;
    byTone[pickTone(Math.random())].push(i);
  }

  const frontCache = makeFront(W, H, dpr);

  const drawRing = (
    tb: number,
    start: number,
    duration: number,
    r0: number,
    r1: number,
    width0: number,
    width1: number,
    rgb: string,
    alpha: number,
  ) => {
    if (!ctx) return;
    const u = (tb - start) / duration;
    if (u < 0 || u > 1) return;
    const e = easeOut(u);
    const r = r0 + (r1 - r0) * e;
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.strokeStyle = `rgba(${rgb}, ${(Math.pow(1 - u, 1.8) * alpha).toFixed(3)})`;
    ctx.lineWidth = width0 + (width1 - width0) * e;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, TAU);
    ctx.stroke();
  };

  const frame = (tb: number) => {
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (tb <= BURST_DUR + 0.02) {
      ctx.drawImage(frontCache, 0, 0, W, H);
      if (tb >= 0) {
        const u = clamp(tb / BURST_DUR, 0, 1);
        const R = Rmax * Math.pow(u, HOLE_POW);
        if (R > 0.5) {
          ctx.globalCompositeOperation = 'destination-out';
          ctx.fillStyle = '#000';
          ctx.globalAlpha = 0.55;
          ctx.fill(holePath(cx, cy, R * 1.07, tb));
          ctx.globalAlpha = 1;
          ctx.fill(holePath(cx, cy, R, tb));
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          // torn edge: a faint lift of light where the charcoal skin breaks
          ctx.strokeStyle = `rgba(241, 238, 231, ${(0.08 * (1 - u)).toFixed(3)})`;
          ctx.lineWidth = 4;
          ctx.stroke(holePath(cx, cy, R * 1.045, tb));
        }
      }
    }

    const ringT = tb + ringDelay;
    drawRing(ringT, 0, 0.52, 18, Math.min(420, maxDim * 0.5), 2.6, 0.8, '164, 40, 46', 0.8);
    drawRing(ringT, 0.02, 0.72, 26, maxDim * 0.62, 2.2, 0.6, '241, 238, 231', 0.3);

    if (tb >= 0) {
      for (let ti = 0; ti < ASH_TONES; ti++) {
        const list = byTone[ti];
        if (!list.length) continue;
        ctx.fillStyle = TONES[ti];
        for (const i of list) {
          const age = tb - t0[i];
          if (age <= 0 || age > GRAIN_LIFE) continue;
          const a = Math.min(1, age / 0.06) * (1 - smooth(0.4, 1.2, age));
          if (a <= 0.004) continue;
          const ca = Math.cos(ang[i]);
          const sa = Math.sin(ang[i]);
          const disp = vel[i] * age * (1 + 0.55 * age);
          const sw = tang[i] * age * (0.5 + 0.4 * age);
          const wob = Math.sin(age * 11 + phase[i]) * (5 + 26 * age);
          const x = x0[i] + ca * disp - sa * (sw + wob);
          const y = y0[i] + sa * disp + ca * (sw + wob) - 9 * age * age;
          const s = size[i] * (1 + 1.7 * age + 0.6 * age * age);
          if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
          ctx.globalAlpha = a;
          const w = s * aspect[i];
          ctx.fillRect(x - w * 0.5, y - s * 0.5, w, s);
        }
      }

      // the ember's sparks ride the blast
      ctx.globalCompositeOperation = 'lighter';
      for (const ti of [8, 9]) {
        const list = byTone[ti];
        if (!list.length) continue;
        ctx.fillStyle = ti === 8 ? '#ff7a55' : '#d03a34';
        for (const i of list) {
          const age = tb - t0[i];
          if (age <= 0 || age > 1.0) continue;
          const ca = Math.cos(ang[i]);
          const sa = Math.sin(ang[i]);
          const disp = vel[i] * 1.25 * age * (1 + 0.6 * age);
          const x = x0[i] + ca * disp - sa * tang[i] * age;
          const y = y0[i] + sa * disp + ca * tang[i] * age;
          const a = Math.min(1, age / 0.05) * Math.pow(1 - age, 1.6) * 0.8;
          const s = size[i] * 1.4 * (1 + 2.6 * age);
          ctx.globalAlpha = a;
          ctx.beginPath();
          ctx.arc(x, y, s * 0.6, 0, TAU);
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    }
  };

  return {
    frame,
    destroy: () => {
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
