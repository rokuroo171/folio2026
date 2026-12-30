// A visitor's drawing kept as the strokes that made it, so it can be undone,
// replayed, resized and remembered without storing pixels.
import { dab, seeded } from './charcoal';

export const TOOLS = [
  { id: 'charcoal', label: 'charcoal', color: '#14120f', size: 0.026, alpha: 0.75 },
  { id: 'red', label: 'red chalk', color: '#a4282e', size: 0.018, alpha: 0.8 },
  { id: 'chalk', label: 'white chalk', color: '#fbf8f1', size: 0.02, alpha: 0.85 },
  { id: 'smudge', label: 'smudge', color: '', size: 0.035, alpha: 0.5 },
  { id: 'eraser', label: 'eraser', color: '#000000', size: 0.045, alpha: 0.9 },
] as const;

export type ToolId = (typeof TOOLS)[number]['id'];

/** Points are x, y, pressure triples; x and y are fractions of the sheet width. */
export interface Mark {
  tool: ToolId;
  size: number;
  seed: number;
  points: number[];
}

/** Returns a painter that lays down a mark segment by segment, the same every time. */
export function brush(c: CanvasRenderingContext2D, mark: Mark) {
  const tool = TOOLS.find((t) => t.id === mark.tool) ?? TOOLS[0];
  const random = seeded(mark.seed);
  const patch = tool.id === 'smudge' ? document.createElement('canvas') : null;
  return (i: number) => {
    const width = c.canvas.width;
    const p = mark.points;
    const a = Math.max(0, i - 1) * 3;
    const b = i * 3;
    const from = [p[a] * width, p[a + 1] * width] as const;
    const to = [p[b] * width, p[b + 1] * width] as const;
    const size = tool.size * mark.size * width * p[b + 2];
    if (patch) {
      smudge(c, patch, from, to, size, tool.alpha);
      return;
    }
    c.globalCompositeOperation = tool.id === 'eraser' ? 'destination-out' : 'source-over';
    if (tool.id === 'eraser') dab(c, tool.color, from, to, size, tool.alpha, random);
    else grain(c, tool.color, from, to, size, tool.alpha, random);
    c.globalCompositeOperation = 'source-over';
  };
}

// Fixed hills in the paper: a stick only catches the high ones until pressed hard.
const tooth = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** Powder left along a segment, dense in the middle and broken at the edge. */
function grain(c: CanvasRenderingContext2D, color: string, from: readonly [number, number], to: readonly [number, number], size: number, alpha: number, random: () => number) {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const cell = Math.max(1.4, c.canvas.width / 1100);
  const spacing = Math.max(1, size * 0.14);
  const steps = Math.max(1, Math.ceil(length / spacing));
  const specks = Math.min(70, Math.ceil((size * spacing) / (cell * cell)) + 4);
  c.fillStyle = color;
  for (let s = 0; s < steps; s++) {
    const u = (s + random()) / steps;
    const cx = from[0] + (to[0] - from[0]) * u;
    const cy = from[1] + (to[1] - from[1]) * u;
    for (let i = 0; i < specks; i++) {
      const angle = random() * Math.PI * 2;
      const r = Math.pow(random(), 0.7) * size * 0.55;
      const x = Math.round((cx + Math.cos(angle) * r) / cell);
      const y = Math.round((cy + Math.sin(angle) * r) / cell);
      const hill = tooth(x, y);
      if (hill < 0.28) continue;
      c.globalAlpha = alpha * hill * (1 - r / size);
      c.fillRect(x * cell, y * cell, cell * 1.25, cell * 1.25);
    }
  }
  c.globalAlpha = 1;
}

// A thumb dragged through the dust: what was under it is carried along.
function smudge(c: CanvasRenderingContext2D, patch: HTMLCanvasElement, from: readonly [number, number], to: readonly [number, number], size: number, alpha: number) {
  const d = Math.max(4, Math.round(size));
  if (patch.width !== d) patch.width = patch.height = d;
  const s = patch.getContext('2d');
  if (!s) return;
  const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const steps = Math.ceil(length / (d * 0.18));
  for (let i = 0; i < steps; i++) {
    const x = from[0] + (to[0] - from[0]) * (i / steps);
    const y = from[1] + (to[1] - from[1]) * (i / steps);
    const nx = from[0] + (to[0] - from[0]) * ((i + 1) / steps);
    const ny = from[1] + (to[1] - from[1]) * ((i + 1) / steps);
    s.globalCompositeOperation = 'source-over';
    s.clearRect(0, 0, d, d);
    s.drawImage(c.canvas, x - d / 2, y - d / 2, d, d, 0, 0, d, d);
    // Soft edge, so the thumb leaves no rim.
    const fade = s.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2);
    fade.addColorStop(0, `rgba(0,0,0,${alpha})`);
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    s.globalCompositeOperation = 'destination-in';
    s.fillStyle = fade;
    s.fillRect(0, 0, d, d);
    c.drawImage(patch, nx - d / 2, ny - d / 2);
  }
}

export function redraw(canvas: HTMLCanvasElement, marks: Mark[]) {
  const c = canvas.getContext('2d');
  if (!c) return;
  c.clearRect(0, 0, canvas.width, canvas.height);
  for (const mark of marks) {
    const paint = brush(c, mark);
    for (let i = 0; i * 3 < mark.points.length; i++) paint(i);
  }
}

const STORE = 'studio-sketch';

export function recall(): Mark[] {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(STORE) ?? '[]');
    return Array.isArray(kept) ? (kept as Mark[]).filter((m) => Array.isArray(m?.points)) : [];
  } catch {
    return [];
  }
}

export function remember(marks: Mark[]) {
  try {
    localStorage.setItem(STORE, JSON.stringify(marks));
  } catch {
    // Full or refused: the drawing still lives on the page.
  }
}
