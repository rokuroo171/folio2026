export type LandmarkSketchId =
  | 'glean'
  | 'capiro'
  | 'raind'
  | 'gallery'
  | 'cv'
  | 'contact';

type Rnd = () => number;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

function rng(seed: number): Rnd {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function jit(rnd: Rnd, amount: number): number {
  return (rnd() * 2 - 1) * amount;
}

function roughLine(
  ctx: CanvasRenderingContext2D,
  rnd: Rnd,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  passes = 2
) {
  for (let i = 0; i < passes; i++) {
    ctx.beginPath();
    ctx.moveTo(x1 + jit(rnd, 1.2), y1 + jit(rnd, 1.2));
    ctx.quadraticCurveTo(
      (x1 + x2) / 2 + jit(rnd, 2.6),
      (y1 + y2) / 2 + jit(rnd, 2.6),
      x2 + jit(rnd, 1.2),
      y2 + jit(rnd, 1.2)
    );
    ctx.stroke();
  }
}

function roughRect(
  ctx: CanvasRenderingContext2D,
  rnd: Rnd,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const o = 3;
  roughLine(ctx, rnd, x - o, y, x + w + o, y);
  roughLine(ctx, rnd, x + w, y - o, x + w, y + h + o);
  roughLine(ctx, rnd, x + w + o, y + h, x - o, y + h);
  roughLine(ctx, rnd, x, y + h + o, x, y - o);
}

function roughEllipse(
  ctx: CanvasRenderingContext2D,
  rnd: Rnd,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) {
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const b = ((i + 1) / steps) * Math.PI * 2;
    roughLine(
      ctx,
      rnd,
      cx + Math.cos(a) * rx,
      cy + Math.sin(a) * ry,
      cx + Math.cos(b) * rx,
      cy + Math.sin(b) * ry,
      1
    );
  }
}

function cross(ctx: CanvasRenderingContext2D, rnd: Rnd, x: number, y: number, r: number) {
  roughLine(ctx, rnd, x - r, y, x + r, y, 1);
  roughLine(ctx, rnd, x, y - r, x, y + r, 1);
}

function nightSky(ctx: CanvasRenderingContext2D, rnd: Rnd, s: number) {
  roughLine(ctx, rnd, -s, s * 0.62, s, s * 0.62, 1);
  for (let i = 0; i < 13; i++) {
    const x = -s * 0.85 + rnd() * s * 1.7;
    const y = -s * 0.9 + rnd() * s * 1.3;
    cross(ctx, rnd, x, y, 1.5 + rnd() * 2);
  }
  roughEllipse(ctx, rnd, s * 0.55, -s * 0.5, s * 0.22, s * 0.22);
}

function viewfinder(ctx: CanvasRenderingContext2D, rnd: Rnd, s: number) {
  roughRect(ctx, rnd, -s * 0.85, -s * 0.62, s * 1.7, s * 1.24);
  roughEllipse(ctx, rnd, 0, 0, s * 0.4, s * 0.4);
  roughLine(ctx, rnd, -s * 0.85, -s * 0.28, -s * 0.5, -s * 0.28, 1);
  roughLine(ctx, rnd, s * 0.85, s * 0.28, s * 0.5, s * 0.28, 1);
  cross(ctx, rnd, 0, 0, s * 0.16);
}

function rainLines(ctx: CanvasRenderingContext2D, rnd: Rnd, s: number) {
  for (let i = -3; i <= 3; i++) {
    const x = i * s * 0.27;
    roughLine(ctx, rnd, x + s * 0.18, -s, x - s * 0.22, s * 0.62, 1);
  }
  roughLine(ctx, rnd, -s * 0.7, s * 0.82, s * 0.7, s * 0.82, 1);
}

function framedPlate(ctx: CanvasRenderingContext2D, rnd: Rnd, s: number) {
  roughRect(ctx, rnd, -s, -s * 0.78, s * 2, s * 1.56);
  roughRect(ctx, rnd, -s * 0.7, -s * 0.52, s * 1.4, s * 1.04);
  roughLine(ctx, rnd, -s * 0.55, s * 0.35, -s * 0.08, -s * 0.25, 1);
  roughLine(ctx, rnd, -s * 0.08, -s * 0.25, s * 0.22, s * 0.1, 1);
  roughLine(ctx, rnd, s * 0.22, s * 0.1, s * 0.55, -s * 0.3, 1);
}

function foldedPage(ctx: CanvasRenderingContext2D, rnd: Rnd, s: number) {
  roughLine(ctx, rnd, -s * 0.8, -s, s * 0.42, -s, 1);
  roughLine(ctx, rnd, s * 0.42, -s, s * 0.8, -s * 0.55, 1);
  roughLine(ctx, rnd, s * 0.8, -s * 0.55, s * 0.8, s, 1);
  roughLine(ctx, rnd, s * 0.8, s, -s * 0.8, s, 1);
  roughLine(ctx, rnd, -s * 0.8, s, -s * 0.8, -s, 1);
  roughLine(ctx, rnd, s * 0.42, -s, s * 0.42, -s * 0.55, 1);
  roughLine(ctx, rnd, s * 0.42, -s * 0.55, s * 0.8, -s * 0.55, 1);
  for (let i = -1; i <= 1; i++) {
    roughLine(ctx, rnd, -s * 0.5, i * s * 0.32, s * 0.28, i * s * 0.32, 1);
  }
}

function openHand(ctx: CanvasRenderingContext2D, rnd: Rnd, s: number) {
  roughLine(ctx, rnd, -s * 0.6, s, -s * 0.6, s * 0.05, 1);
  roughLine(ctx, rnd, -s * 0.6, s * 0.05, -s * 0.5, -s * 0.3, 1);
  for (let i = 0; i < 4; i++) {
    const x = -s * 0.45 + i * s * 0.3;
    const tip = -s * (0.72 - i * 0.06);
    roughLine(ctx, rnd, x, -s * 0.3, x, tip, 1);
    roughLine(ctx, rnd, x, tip, x + s * 0.16, tip + s * 0.04, 1);
    roughLine(ctx, rnd, x + s * 0.16, tip + s * 0.04, x + s * 0.16, -s * 0.28, 1);
  }
  roughLine(ctx, rnd, -s * 0.6, s, s * 0.62, s, 1);
  roughLine(ctx, rnd, s * 0.62, s, s * 0.62, s * 0.15, 1);
  roughLine(ctx, rnd, s * 0.62, s * 0.15, s * 0.32, -s * 0.3, 1);
}

export function drawLandmarkSketch(
  ctx: CanvasRenderingContext2D,
  id: LandmarkSketchId,
  x: number,
  y: number,
  size: number
): void {
  const rnd = rng(hash(id));
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (id) {
    case 'glean':
      nightSky(ctx, rnd, size);
      break;
    case 'capiro':
      viewfinder(ctx, rnd, size);
      break;
    case 'raind':
      rainLines(ctx, rnd, size);
      break;
    case 'gallery':
      framedPlate(ctx, rnd, size);
      break;
    case 'cv':
      foldedPage(ctx, rnd, size);
      break;
    case 'contact':
      openHand(ctx, rnd, size);
      break;
  }

  ctx.restore();
}

export function drawRoughOutline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
): void {
  const rnd = rng(hash('outline'));
  ctx.save();
  ctx.lineWidth = 1;
  roughRect(ctx, rnd, x - size * 1.25, y - size * 1.25, size * 2.5, size * 2.5);
  ctx.restore();
}

export function drawCutNumeral(
  ctx: CanvasRenderingContext2D,
  digit: '4' | '0',
  x: number,
  y: number,
  height: number,
  groove: boolean
): void {
  const seed = hash(`${digit}-${Math.round(x)}-${Math.round(y)}`);
  const rnd = rng(seed);
  const w = height * 0.62;
  const top = y - height / 2;
  const bottom = y + height / 2;
  const segments: Array<[number, number, number, number]> = [];

  if (digit === '4') {
    segments.push([x + w * 0.16, top, x - w * 0.46, y + height * 0.02]);
    segments.push([x - w * 0.46, y + height * 0.02, x + w * 0.46, y + height * 0.02]);
    segments.push([x + w * 0.16, top - height * 0.03, x + w * 0.16, bottom]);
  } else {
    const steps = 16;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
      const b = ((i + 1) / steps) * Math.PI * 2 - Math.PI / 2;
      const wobbleA = 1 + Math.sin(a * 3 + seed) * 0.045;
      const wobbleB = 1 + Math.sin(b * 3 + seed) * 0.045;
      segments.push([
        x + Math.cos(a) * (w / 2) * wobbleA,
        y + Math.sin(a) * (height / 2) * wobbleA,
        x + Math.cos(b) * (w / 2) * wobbleB,
        y + Math.sin(b) * (height / 2) * wobbleB,
      ]);
    }
  }

  if (!groove) return;

  const tilt = (rnd() - 0.5) * 0.045;
  const passes = [
    { width: Math.max(12, height * 0.11), color: 'rgba(4, 4, 3, 0.9)', dx: height * 0.022, dy: height * 0.028 },
    { width: Math.max(9, height * 0.085), color: '#2b2925', dx: 0, dy: 0 },
    { width: Math.max(2, height * 0.016), color: 'rgba(241, 238, 231, 0.3)', dx: -height * 0.016, dy: -height * 0.02 },
  ];

  for (const pass of passes) {
    ctx.save();
    ctx.translate(pass.dx, pass.dy);
    ctx.rotate(tilt);
    ctx.lineWidth = pass.width;
    ctx.strokeStyle = pass.color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (pass.width > height * 0.05) {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = height * 0.06;
      ctx.shadowOffsetY = height * 0.012;
    }
    for (const [x1, y1, x2, y2] of segments) {
      roughLine(ctx, rng(hash(`${pass.color}-${x1}-${y1}-${seed}`)), x1, y1, x2, y2, 1);
    }
    ctx.restore();
  }
}

let grainTile: HTMLCanvasElement | null = null;

function getGrainTile(): HTMLCanvasElement {
  if (grainTile) return grainTile;
  const tile = document.createElement('canvas');
  tile.width = 180;
  tile.height = 180;
  const ctx = tile.getContext('2d')!;
  const rnd = rng(hash('sheet-grain'));
  for (let i = 0; i < 1500; i++) {
    const x = rnd() * tile.width;
    const y = rnd() * tile.height;
    const a = 0.02 + rnd() * 0.06;
    ctx.fillStyle = `rgba(1, 1, 1, ${a})`;
    ctx.fillRect(x, y, rnd() < 0.85 ? 1 : 2, rnd() < 0.85 ? 1 : 2);
  }
  grainTile = tile;
  return tile;
}

export function paintSheetGrain(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const pattern = ctx.createPattern(getGrainTile(), 'repeat');
  if (!pattern) return;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, width, height);
}
