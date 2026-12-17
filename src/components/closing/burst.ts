// The burst: the charcoal front loosens into ash and blows past the viewer,
// opening an irregular hole that reveals the studio underneath.

export const BURST_DUR = 1.42;
const GRAIN_LIFE = 1.3;
const HOLE_POW = 1.55;
const TAU = Math.PI * 2;

const TONES = [
  '#1f1d1b',
  '#2a2725',
  '#3a3734',
  '#4c4843',
  '#66615a',
  '#8e8a82',
  '#c4beb3',
  '#f1eee7',
  '#e0603f',
  '#b0302f',
];
const TONE_CUTS = [0.24, 0.45, 0.62, 0.75, 0.85, 0.915, 0.955, 0.978, 0.992, 1.0];

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function pickTone(r: number) {
  for (let i = 0; i < TONE_CUTS.length; i++) if (r < TONE_CUTS[i]) return i;
  return 0;
}

function makeGrainTile(): HTMLCanvasElement {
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
  return tile;
}

function holePath(cx: number, cy: number, R: number, t: number): Path2D {
  const p = new Path2D();
  const n = 84;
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

export interface Burst {
  frame: (tb: number) => void;
  destroy: () => void;
}

export function createBurst(canvas: HTMLCanvasElement, cx: number, cy: number, coarse: boolean): Burst {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 1.75);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d', { alpha: true });

  const count = coarse ? 2600 : 4800;
  const x0 = new Float32Array(count);
  const y0 = new Float32Array(count);
  const ang = new Float32Array(count);
  const dist = new Float32Array(count);
  const t0 = new Float32Array(count);
  const vel = new Float32Array(count);
  const tang = new Float32Array(count);
  const size = new Float32Array(count);
  const phase = new Float32Array(count);
  const tone = new Uint8Array(count);
  const warm: number[] = [];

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
    vel[i] = 120 + 980 * Math.pow(Math.random(), 2.3);
    tang[i] = (Math.random() - 0.5) * 240;
    size[i] = 0.7 + Math.random() * 1.9;
    phase[i] = Math.random() * TAU;
    tone[i] = pickTone(Math.random());
    if (tone[i] >= 8) warm.push(i);
  }

  const grainTile = makeGrainTile();
  const pattern = ctx ? ctx.createPattern(grainTile, 'repeat') : null;

  const drawHole = (R: number, tb: number) => {
    if (!ctx) return;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    for (let k = 0; k < 5; k++) {
      const f = 1.16 - k * 0.07;
      ctx.globalAlpha = k === 4 ? 1 : 0.3;
      ctx.fill(holePath(cx, cy, R * f, tb), 'evenodd');
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  };

  const frame = (tb: number) => {
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    if (tb <= BURST_DUR + 0.02) {
      if (pattern) ctx.fillStyle = pattern;
      else ctx.fillStyle = '#0e0e0d';
      ctx.fillRect(0, 0, W, H);

      const u = clamp(tb / BURST_DUR, 0, 1);
      const R = Rmax * Math.pow(u, HOLE_POW);
      if (R > 0.5) {
        drawHole(R, tb);
        // torn edge: a faint lift of light where the charcoal skin breaks
        ctx.strokeStyle = `rgba(241, 238, 231, ${(0.1 * (1 - u)).toFixed(3)})`;
        ctx.lineWidth = 9;
        ctx.stroke(holePath(cx, cy, R * 1.1, tb));
      }
    }

    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < count; i++) {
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
      const s = size[i] * (1 + 3.3 * age + 1.3 * age * age);
      if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = TONES[tone[i]];
      ctx.fillRect(x - s * 0.5, y - s * 0.5, s, s);
    }

    // the ember's sparks ride the blast
    ctx.globalCompositeOperation = 'lighter';
    for (const i of warm) {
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
      ctx.fillStyle = tone[i] === 8 ? '#ff7a55' : '#d03a34';
      ctx.beginPath();
      ctx.arc(x, y, s * 0.6, 0, TAU);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  };

  return {
    frame,
    destroy: () => {
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}
