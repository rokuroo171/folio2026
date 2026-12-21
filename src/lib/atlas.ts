// Charcoal sheet and the hand-drawn atlas beneath it. All of this is drawn
// with code; the owner's landmark sketches swap in when they land at
// public/art/landmarks/<name>.png.

import { drawCutNumeral, drawLandmarkSketch } from './landmarkSketch';
import {
  REVEAL_AT,
  sketchSize,
  type Landmark,
  type LandmarkId,
} from './rubbing';

export interface RubState {
  charcoal: number;
  stylus: number;
}

export type Progress = Record<string, RubState>;

const BONE = '241, 238, 231';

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

function jitter(rnd: Rnd, amount: number): number {
  return (rnd() * 2 - 1) * amount;
}

/* Owner sketches swap in automatically when the file exists. */

const artCache = new Map<LandmarkId, HTMLImageElement | null>();
const artTried = new Set<LandmarkId>();
let artListener: (() => void) | null = null;

export function onLandmarkArtReady(listener: () => void) {
  artListener = listener;
  return () => {
    if (artListener === listener) artListener = null;
  };
}

export function landmarkArt(id: LandmarkId): HTMLImageElement | null {
  if (artTried.has(id)) return artCache.get(id) ?? null;
  artTried.add(id);
  const image = new Image();
  image.decoding = 'async';
  image.src = `/art/landmarks/${id}.png`;
  image.onload = () => {
    artCache.set(id, image);
    artListener?.();
  };
  image.onerror = () => artCache.set(id, null);
  return null;
}

function bone(alpha: number): string {
  return `rgba(${BONE}, ${alpha})`;
}

/* The atlas plate under the charcoal. */

function plateField(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const rnd = rng(hash('plate-field'));
  const base = ctx.createRadialGradient(
    width * 0.46,
    height * 0.42,
    Math.min(width, height) * 0.08,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  base.addColorStop(0, '#27241e');
  base.addColorStop(0.55, '#211f1a');
  base.addColorStop(1, '#171613');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 22; i++) {
    const x = rnd() * width;
    const y = rnd() * height;
    const r = 40 + rnd() * Math.max(width, height) * 0.16;
    const blot = ctx.createRadialGradient(x, y, 0, x, y, r);
    blot.addColorStop(0, `rgba(241, 238, 231, ${0.014 + rnd() * 0.02})`);
    blot.addColorStop(1, 'rgba(241, 238, 231, 0)');
    ctx.fillStyle = blot;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function contourLines(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const rnd = rng(hash('contours-off-map'));
  ctx.save();
  ctx.lineCap = 'round';
  for (let band = 0; band < 5; band++) {
    const base = height * (0.13 + band * 0.2) + width * 0.02 * band;
    ctx.strokeStyle = bone(band === 2 ? 0.14 : 0.09);
    ctx.lineWidth = band === 2 ? 1.3 : 0.9;
    ctx.beginPath();
    for (let x = -20; x <= width + 20; x += 16) {
      const y =
        base +
        Math.sin(x * 0.0042 + band * 1.3) * height * 0.055 +
        Math.cos(x * 0.011 + band * 0.7) * height * 0.016 +
        jitter(rnd, 1.1);
      if (x === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function routeLine(ctx: CanvasRenderingContext2D, landmarks: Landmark[], width: number, height: number) {
  const rnd = rng(hash('route-off-map'));
  ctx.save();
  ctx.strokeStyle = bone(0.2);
  ctx.lineWidth = 1.15;
  ctx.setLineDash([3, 7]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  landmarks.forEach((landmark, index) => {
    const x = landmark.x * width;
    const y = landmark.y * height;
    if (index === 0) {
      ctx.moveTo(x, y);
      return;
    }
    const px = landmarks[index - 1].x * width;
    const py = landmarks[index - 1].y * height;
    ctx.quadraticCurveTo(
      (px + x) / 2 + jitter(rnd, 26),
      (py + y) / 2 + jitter(rnd, 26),
      x,
      y
    );
  });
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

const twinMaskCache = new Map<string, boolean[]>();

function twinMask(id: LandmarkId, cells: number): boolean[] {
  const key = `${id}:${cells}:${artCache.get(id) ? 'art' : 'code'}`;
  const cached = twinMaskCache.get(key);
  if (cached) return cached;

  const off = document.createElement('canvas');
  off.width = cells;
  off.height = cells;
  const ctx = off.getContext('2d');
  const mask: boolean[] = new Array(cells * cells).fill(false);
  if (!ctx) return mask;

  const art = landmarkArt(id);
  if (art) {
    const height = cells * art.height / art.width;
    ctx.drawImage(art, 0, (cells - height) / 2, cells, height);
  } else {
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 2.1;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    drawLandmarkSketch(ctx, id, cells / 2, cells / 2, cells * 0.44);
  }
  const data = ctx.getImageData(0, 0, cells, cells).data;
  for (let i = 0; i < mask.length; i++) {
    const offset = i * 4;
    // The supplied sketches have opaque dark paper behind the light marks.
    const light = (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
    mask[i] = data[offset + 3] > 40 && light > 29;
  }
  twinMaskCache.set(key, mask);
  return mask;
}

function drawTwin(
  ctx: CanvasRenderingContext2D,
  id: LandmarkId,
  x: number,
  y: number,
  side: number,
  stylusProgress: number
) {
  const cells = 19;
  const cell = side / cells;
  const mask = twinMask(id, cells);
  const filled = Math.round(mask.filter(Boolean).length * Math.min(1, stylusProgress / REVEAL_AT));
  let drawn = 0;

  ctx.save();
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const px = x + col * cell;
      const py = y + row * cell;
      ctx.strokeStyle = bone(0.13);
      ctx.lineWidth = 0.6;
      ctx.strokeRect(px + 0.5, py + 0.5, cell - 1, cell - 1);
      if (mask[row * cells + col] && drawn < filled) {
        ctx.fillStyle = bone(0.82);
        ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
        drawn++;
      }
    }
  }
  ctx.restore();
}

function drawSketch(
  ctx: CanvasRenderingContext2D,
  id: LandmarkId,
  x: number,
  y: number,
  size: number,
  alpha: number,
  lineWidth: number
) {
  const art = landmarkArt(id);
  if (art) {
    const w = size * 2;
    const ratio = art.height && art.width ? art.height / art.width : 1;
    const h = w * ratio;
    ctx.save();
    ctx.globalAlpha = alpha;
    // The supplied paper is darker than the atlas, so lighten preserves only its marks.
    ctx.globalCompositeOperation = 'lighten';
    ctx.drawImage(art, x - w / 2, y - h / 2, w, h);
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.strokeStyle = bone(alpha);
  ctx.lineWidth = lineWidth;
  drawLandmarkSketch(ctx, id, x, y, size);
  ctx.restore();
}

function drawLandmark(
  ctx: CanvasRenderingContext2D,
  landmark: Landmark,
  width: number,
  height: number,
  progress: Progress
) {
  const state = progress[landmark.id] ?? { charcoal: 0, stylus: 0 };
  const revealed = state.charcoal >= REVEAL_AT;
  const complete = revealed && state.stylus >= REVEAL_AT;
  const size = sketchSize(width, height);
  const cx = landmark.x * width;
  const cy = landmark.y * height;
  const rnd = rng(hash(`landmark-show-${landmark.id}`));

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  drawSketch(ctx, landmark.id, cx, cy, size, complete ? 0.92 : revealed ? 0.72 : 0.48, complete ? 1.7 : 1.35);

  if (revealed) {
    const side = size * 1.05;
    drawTwin(ctx, landmark.id, cx + size * 0.7, cy - side / 2, side, state.stylus);

    if (complete) {
      const left = cx - size * 1.15;
      const right = cx + size * 1.85;
      ctx.strokeStyle = bone(0.72);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      const midX = (left + right) / 2;
      ctx.ellipse(midX, cy, (right - left) / 2, size * 1.25, jitter(rnd, 0.04), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = bone(0.28);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(midX, cy, (right - left) / 2 + 3.5, size * 1.25 + 3, jitter(rnd, 0.05), 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeStyle = bone(0.32);
      ctx.lineWidth = 0.9;
      ctx.setLineDash([2, 4]);
      ctx.beginPath();
      ctx.ellipse(cx + size * 0.35, cy, size * 1.75, size * 1.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ctx.restore();
}

export function drawAtlas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  landmarks: Landmark[],
  progress: Progress
): void {
  ctx.clearRect(0, 0, width, height);
  plateField(ctx, width, height);
  contourLines(ctx, width, height);
  routeLine(ctx, landmarks, width, height);
  for (const landmark of landmarks) drawLandmark(ctx, landmark, width, height, progress);
}

/* The charcoal cover. */

export function paintCover(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const rnd = rng(hash('cover-off-map'));
  const field = ctx.createLinearGradient(0, 0, width, height);
  field.addColorStop(0, '#161512');
  field.addColorStop(0.5, '#131210');
  field.addColorStop(1, '#171612');
  ctx.fillStyle = field;
  ctx.fillRect(0, 0, width, height);

  for (let i = 0; i < 16; i++) {
    const x = rnd() * width;
    const y = rnd() * height;
    const r = 30 + rnd() * Math.max(width, height) * 0.22;
    const cloud = ctx.createRadialGradient(x, y, 0, x, y, r);
    const light = rnd() > 0.45;
    cloud.addColorStop(0, light ? `rgba(74, 70, 62, ${0.05 + rnd() * 0.09})` : `rgba(4, 4, 3, ${0.14 + rnd() * 0.16})`);
    cloud.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cloud;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x1 = rnd() * width;
    const y1 = rnd() * height;
    const len = Math.max(width, height) * (0.18 + rnd() * 0.4);
    const angle = -0.6 + rnd() * 1.2;
    const x2 = x1 + Math.cos(angle) * len;
    const y2 = y1 + Math.sin(angle) * len;
    ctx.strokeStyle = rnd() > 0.5 ? `rgba(86, 81, 71, ${0.028 + rnd() * 0.045})` : `rgba(0, 0, 0, ${0.1 + rnd() * 0.12})`;
    ctx.lineWidth = 26 + rnd() * 74;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(
      (x1 + x2) / 2 + jitter(rnd, height * 0.08),
      (y1 + y2) / 2 + jitter(rnd, height * 0.08),
      x2,
      y2
    );
    ctx.stroke();
  }
  ctx.restore();

  const tooth = Math.round((width * height) / 260);
  for (let i = 0; i < tooth; i++) {
    const x = rnd() * width;
    const y = rnd() * height;
    if (rnd() > 0.5) {
      ctx.fillStyle = `rgba(241, 238, 231, ${0.015 + rnd() * 0.035})`;
    } else {
      ctx.fillStyle = `rgba(0, 0, 0, ${0.12 + rnd() * 0.22})`;
    }
    const s = rnd() > 0.9 ? 2 : 1;
    ctx.fillRect(x, y, s, s);
  }

  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    Math.min(width, height) * 0.3,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignette.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

export function paintNumerals(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const numeralHeight = Math.min(width, height) * 0.235;
  const gap = numeralHeight * 1.27;
  const centerX = width * 0.5;
  const y = height * 0.33;
  drawCutNumeral(ctx, '4', centerX - gap, y, numeralHeight, true);
  drawCutNumeral(ctx, '0', centerX, y, numeralHeight, true);
  drawCutNumeral(ctx, '4', centerX + gap, y, numeralHeight, true);
}

/* Rubs. */

function rubGradient(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  radius: number,
  strength: number
) {
  const grad = ctx.createRadialGradient(px, py, radius * 0.15, px, py, radius);
  grad.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
  grad.addColorStop(0.62, `rgba(0, 0, 0, ${strength * 0.72})`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(px, py, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function stampRubPoint(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  radius: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  rubGradient(ctx, px, py, radius, 0.95);
  ctx.restore();
}

export function stampRubStroke(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  radius: number
): void {
  const dist = Math.hypot(x2 - x1, y2 - y1);
  const step = Math.max(2.5, radius * 0.22);
  const count = Math.max(1, Math.ceil(dist / step));
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const ix = x1 + (x2 - x1) * t;
    const iy = y1 + (y2 - y1) * t;
    const wobble = radius * (0.85 + ((Math.sin(ix * 0.31 + iy * 0.19) + 1) * 0.16));
    stampRubPoint(ctx, ix, iy, wobble);
  }
}

export function stampHoverPoint(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  radius: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  rubGradient(ctx, px, py, radius, 0.06);
  ctx.restore();
}

/* Tools. */

export function drawTool(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  tilt: number,
  pressing: boolean,
  tool: 'charcoal' | 'stylus'
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  if (pressing) {
    const press = ctx.createRadialGradient(0, 0, 0, 0, 0, 18 * scale);
    press.addColorStop(0, 'rgba(241, 238, 231, 0.2)');
    press.addColorStop(1, 'rgba(241, 238, 231, 0)');
    ctx.fillStyle = press;
    ctx.beginPath();
    ctx.arc(0, 0, 18 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(-Math.PI / 4.2);
  const len = 52 * scale;
  const halfW = (tool === 'stylus' ? 1.9 : 4.4) * scale;

  ctx.fillStyle = tool === 'stylus' ? '#1c1b18' : '#232019';
  ctx.strokeStyle = 'rgba(241, 238, 231, 0.82)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-halfW, -6 * scale);
  ctx.lineTo(halfW, -6 * scale);
  ctx.lineTo(halfW * 1.15, -len);
  ctx.lineTo(-halfW * 1.15, -len);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = tool === 'stylus' ? '#f1eee7' : '#0d0d0b';
  ctx.beginPath();
  ctx.moveTo(-halfW, -6 * scale);
  ctx.lineTo(halfW, -6 * scale);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  if (tool === 'charcoal') {
    ctx.strokeStyle = 'rgba(241, 238, 231, 0.22)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-halfW * 0.5, -12 * scale);
    ctx.lineTo(-halfW * 0.2, -len + 5 * scale);
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(241, 238, 231, 0.9)';
    ctx.fillRect(-halfW * 0.6, -len * 0.62, halfW * 0.6, halfW * 0.6);
    ctx.fillRect(halfW * 0.4, -len * 0.72, halfW * 0.5, halfW * 0.5);
  }

  ctx.restore();
}

