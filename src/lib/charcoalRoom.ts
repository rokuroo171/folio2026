type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point, Point];

const WIDTH = 1152;
const HEIGHT = 720;
const DETAIL_SCALE = WIDTH / 1536;
const HORIZON = 0.7;
let cached: HTMLCanvasElement | undefined;

function randomSource(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function noiseField(width: number, height: number, cell: number, random: () => number) {
  const cols = Math.ceil(width / cell) + 2;
  const rows = Math.ceil(height / cell) + 2;
  const values = Float32Array.from({ length: cols * rows }, () => random() * 2 - 1);
  return (x: number, y: number) => {
    const gx = x / cell;
    const gy = y / cell;
    const ix = Math.floor(gx);
    const iy = Math.floor(gy);
    const fx = gx - ix;
    const fy = gy - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const i = iy * cols + ix;
    const a = values[i] + (values[i + 1] - values[i]) * sx;
    const b = values[i + cols] + (values[i + cols + 1] - values[i + cols]) * sx;
    return a + (b - a) * sy;
  };
}

function pointOn(curve: Curve, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    curve[0][0] * a + curve[1][0] * b + curve[2][0] * c + curve[3][0] * d,
    curve[0][1] * a + curve[1][1] * b + curve[2][1] * c + curve[3][1] * d,
  ];
}

function scaledCurve(points: Curve): Curve {
  return points.map(([x, y]) => [x * WIDTH, y * HEIGHT] as Point) as unknown as Curve;
}

function dryStroke(
  ctx: CanvasRenderingContext2D,
  curve: Curve,
  width: number,
  tone: number,
  opacity: number,
  random: () => number,
) {
  width *= DETAIL_SCALE;
  const bristles = Math.ceil(width * 0.8);
  const phase = random() * 6.28;
  ctx.lineCap = 'round';
  for (let b = 0; b < bristles; b++) {
    const offset = (b / bristles - 0.5) * width;
    const edge = Math.sin(Math.PI * b / bristles);
    const start = random() * (0.12 + (1 - edge) * 0.17);
    const end = 0.72 + random() * 0.28;
    const steps = 18;
    const wobble = random() * 3;
    ctx.strokeStyle = `rgba(${tone},${tone - 2},${tone - 6},${opacity * edge * (0.35 + random() * 0.65)})`;
    ctx.lineWidth = 0.5 + random() * 1.5;
    ctx.beginPath();
    let drawing = false;
    for (let s = 0; s <= steps; s++) {
      const t = start + (end - start) * s / steps;
      const p = pointOn(curve, t);
      const q = pointOn(curve, Math.min(1, t + 0.003));
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const length = Math.hypot(dx, dy) || 1;
      const bend = offset * (0.72 + 0.28 * Math.sin(Math.PI * t))
        + Math.sin(t * 15 + phase + b * 0.06) * wobble;
      const x = p[0] - dy / length * bend;
      const y = p[1] + dx / length * bend;
      if (!drawing) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      drawing = true;
      if (random() < 0.055 + (1 - edge) * 0.11) drawing = false;
    }
    ctx.stroke();
  }
}

function hatchCluster(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  angle: number,
  tone: number,
  random: () => number,
) {
  radius *= DETAIL_SCALE;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const count = 18 + Math.floor(random() * 24);
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const across = (random() + random() - 1) * radius;
    const along = (random() + random() - 1) * radius * 0.8;
    const x = cx + dx * along - dy * across;
    const y = cy + dy * along + dx * across;
    const len = radius * (0.08 + random() * 0.42);
    ctx.strokeStyle = `rgba(${tone},${tone - 2},${tone - 6},${0.05 + random() * 0.17})`;
    ctx.lineWidth = 0.45 + random() * 1.3;
    ctx.beginPath();
    ctx.moveTo(x - dx * len / 2, y - dy * len / 2);
    ctx.quadraticCurveTo(x + dy * 2, y - dx * 2, x + dx * len / 2, y + dy * len / 2);
    ctx.stroke();
  }
}

export function createCharcoalRoomTexture(): HTMLCanvasElement {
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Canvas 2D is unavailable for the charcoal room.');
  const random = randomSource(814703);
  const broad = noiseField(WIDTH, HEIGHT, 110, random);
  const middle = noiseField(WIDTH, HEIGHT, 24, random);
  const grain = noiseField(WIDTH, HEIGHT, 4, random);
  const image = ctx.createImageData(WIDTH, HEIGHT);
  for (let y = 0; y < HEIGHT; y++) {
    const v = y / HEIGHT;
    for (let x = 0; x < WIDTH; x++) {
      const u = x / WIDTH;
      const floor = Math.max(0, (v - HORIZON) / (1 - HORIZON));
      const lx = (u - 0.43) * 1.1;
      const ly = (v - 0.38) * 1.45;
      const light = Math.max(0, 1 - Math.sqrt(lx * lx + ly * ly));
      const edge = Math.max(0, Math.abs(u - 0.5) - 0.39) * 19;
      const side = Math.max(0, 0.055 + 0.025 * v - u, u - (0.95 - 0.035 * v)) * 25;
      const grit = (random() - 0.5) * (4 + light * 3);
      const value = 14 + light * 11 - floor * 3 - edge - side
        + broad(x, y) * 2.8 + middle(x, y) * 1.9 + grain(x, y) * 1.6 + grit;
      const i = (y * WIDTH + x) * 4;
      image.data[i] = value + 1.5;
      image.data[i + 1] = value + 0.8;
      image.data[i + 2] = value - 1.2;
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, WIDTH, HEIGHT * HORIZON);
  ctx.clip();
  const wall: Curve[] = [
    [[-0.1, 0.48], [0.12, 0.43], [0.3, 0.15], [0.58, 0.1]],
    [[0.08, 0.68], [0.23, 0.52], [0.45, 0.46], [0.66, 0.37]],
    [[0.29, 0.09], [0.51, 0.04], [0.78, 0.16], [1.08, 0.08]],
    [[0.57, 0.59], [0.71, 0.49], [0.89, 0.44], [1.05, 0.25]],
    [[-0.1, 0.2], [0.02, 0.18], [0.12, 0.06], [0.22, -0.07]],
    [[0.45, 0.69], [0.58, 0.65], [0.78, 0.58], [0.97, 0.59]],
    [[0.73, 0.27], [0.83, 0.24], [0.96, 0.14], [1.07, 0.16]],
  ];
  wall.forEach((curve, i) => {
    dryStroke(ctx, scaledCurve(curve), 35 + random() * 70, i % 3 === 1 ? 8 : 74,
      i % 3 === 1 ? 0.52 : 0.2, random);
  });
  for (let i = 0; i < 32; i++) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT * HORIZON;
    const angle = -0.58 + (random() - 0.5) * 0.8;
    hatchCluster(ctx, x, y, 35 + random() * 90, angle, i % 4 === 0 ? 9 : 66, random);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, HEIGHT * HORIZON, WIDTH, HEIGHT * (1 - HORIZON));
  ctx.clip();
  const floorMarks: Curve[] = [
    [[-0.1, 0.82], [0.18, 0.73], [0.43, 0.79], [0.67, 0.71]],
    [[0.2, 1.04], [0.32, 0.88], [0.43, 0.78], [0.53, 0.7]],
    [[0.98, 1.05], [0.89, 0.87], [0.74, 0.77], [0.61, 0.71]],
    [[-0.08, 0.98], [0.22, 0.89], [0.56, 0.98], [1.06, 0.82]],
  ];
  floorMarks.forEach((curve, i) => {
    dryStroke(ctx, scaledCurve(curve), 25 + random() * 55, i === 1 ? 8 : 64, 0.18, random);
  });
  for (let i = 0; i < 23; i++) {
    const x = random() * WIDTH;
    const y = HEIGHT * HORIZON + random() * HEIGHT * (1 - HORIZON);
    const angle = Math.atan2(y - HEIGHT * 0.58, x - WIDTH * 0.53);
    hatchCluster(ctx, x, y, 25 + (y / HEIGHT - HORIZON) * 250, angle, 61, random);
  }
  ctx.restore();
  cached = canvas;
  return canvas;
}
