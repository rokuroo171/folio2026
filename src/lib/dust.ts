// Seeded charcoal dust shared by the 2D still and the WebGL hero.
// Homes live in normalised viewport space; depth and seed drive the slow drift.
// The still draws a field that has already been swept diagonally.

export const DUST = {
  desktopCount: 25000,
  phoneCount: 8000,
  stillCount: 9000,
  maxDpr: 1.5,
  grainMin: 1.1,
  grainMax: 3.1,
  pushRadius: 0.17,
  pushDistance: 0.2,
  trailLife: 1.35,
  trailMax: 14,
  sweepDelay: 600,
  sweepDuration: 1150,
} as const;

export interface Grains {
  count: number;
  home: Float32Array<ArrayBuffer>;
  size: Float32Array<ArrayBuffer>;
  alpha: Float32Array<ArrayBuffer>;
  depth: Float32Array<ArrayBuffer>;
  seed: Float32Array<ArrayBuffer>;
}

function randomFrom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeGrains(count: number, seed = 20261217): Grains {
  const rand = randomFrom(seed);
  const home = new Float32Array(count * 2);
  const size = new Float32Array(count);
  const alpha = new Float32Array(count);
  const depth = new Float32Array(count);
  const seedArr = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    home[i * 2] = rand();
    home[i * 2 + 1] = rand();
    size[i] = DUST.grainMin + rand() * (DUST.grainMax - DUST.grainMin);
    alpha[i] = 0.22 + rand() * 0.44;
    depth[i] = i % 3 === 0 ? rand() * 0.34 : i % 3 === 1 ? 0.34 + rand() * 0.33 : 0.67 + rand() * 0.33;
    seedArr[i] = rand() * Math.PI * 2;
  }
  return { count, home, size, alpha, depth, seed: seedArr };
}

export interface TrailPoint {
  x: number;
  y: number;
  strength: number;
  radius: number;
  at: number;
}

export class DustSim {
  readonly trail: TrailPoint[] = [];
  private readonly packed: Float32Array<ArrayBuffer>;

  constructor() {
    this.packed = new Float32Array(DUST.trailMax * 4);
  }

  get uniforms(): Float32Array<ArrayBuffer> {
    return this.packed;
  }

  push(x: number, y: number, now: number, strength = 1, radius: number = DUST.pushRadius) {
    const last = this.trail[this.trail.length - 1];
    if (last && Math.hypot(last.x - x, last.y - y) < 0.006 && now - last.at < 70) {
      last.at = now;
      last.strength = Math.max(last.strength, strength);
      last.radius = Math.max(last.radius, radius);
      return;
    }
    this.trail.push({ x, y, strength, radius, at: now });
    if (this.trail.length > DUST.trailMax) this.trail.shift();
  }

  step(now: number) {
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const p = this.trail[i];
      const age = (now - p.at) / (DUST.trailLife * 1000);
      if (age >= 1) {
        this.trail.splice(i, 1);
        continue;
      }
      p.strength = (1 - age) * (1 - age);
    }
    this.packed.fill(0);
    for (let i = 0; i < this.trail.length; i++) {
      const p = this.trail[i];
      const o = i * 4;
      this.packed[o] = p.x;
      this.packed[o + 1] = p.y;
      this.packed[o + 2] = p.strength;
      this.packed[o + 3] = p.radius;
    }
  }

  clear() {
    this.trail.length = 0;
    this.packed.fill(0);
  }
}

export function isPhoneWidth(width: number): boolean {
  return width <= 720;
}

export interface StillOptions {
  sparse?: boolean;
  swept?: boolean;
}

// Static still. The diagonal sweep has already happened, so the room reads
// through a cleared band before any pointer exists.
export function drawStill(
  ctx: CanvasRenderingContext2D,
  grains: Grains,
  sim: DustSim,
  width: number,
  height: number,
  dpr: number,
  options: StillOptions = {},
) {
  const { sparse = false, swept = true } = options;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // no clear here: the caller paints the room, wordmark and paper first, and
  // this layer only adds dust over them

  const aspect = width / height;
  const points = sim.trail;
  const levelScale = sparse ? 0.7 : 1;

  for (let i = 0; i < grains.count; i++) {
    let nx = grains.home[i * 2];
    let ny = grains.home[i * 2 + 1];

    for (let j = 0; j < points.length; j++) {
      const p = points[j];
      const dx = (nx - p.x) * aspect;
      const dy = ny - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= p.radius || dist < 0.0001) continue;
      const push = (1 - dist / p.radius) * p.strength * DUST.pushDistance;
      nx += (dx / dist) * push * 0.5;
      ny += (dy / dist) * push;
    }

    if (swept) {
      // distance from the diagonal wipe, x + y = 1 in aspect-corrected space
      const band = Math.abs(nx * aspect + ny - 1) / Math.sqrt(aspect * aspect + 1);
      if (band < 0.075) continue;
      if (band < 0.17) {
        const edge = (band - 0.075) / 0.095;
        nx += (nx - 0.5) * 0.08 * (1 - edge);
        ny += (ny - 0.5) * 0.08 * (1 - edge);
      }
    }

    const depth = grains.depth[i];
    const size = grains.size[i] * (0.65 + depth * 0.85);
    const alpha = grains.alpha[i] * levelScale * (0.55 + (1 - depth) * 0.45);
    const tone = i % 11 === 0 ? '198,192,180' : '122,117,108';
    ctx.fillStyle = `rgba(${tone},${alpha.toFixed(3)})`;
    ctx.fillRect(nx * width - size / 2, ny * height - size / 2, size, size);
  }
}
