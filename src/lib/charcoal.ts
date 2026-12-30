// A small charcoal stick: parallel bristles dragged along a path. Every mark on the
// site that is not one of the owner's drawings comes from here.
export type Pt = readonly [number, number];

export function seeded(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// One fixed value per bristle, so a streak stays a streak along the stroke.
const grainAt = (k: number) => {
  const v = Math.sin(k * 127.1 + 31.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Drags the flat of the stick from a to b: broken parallel streaks and a few crumbs. */
export function dab(c: CanvasRenderingContext2D, color: string, a: Pt, b: Pt, size: number, alpha: number, random = Math.random) {
  let dx = b[0] - a[0];
  let dy = b[1] - a[1];
  let length = Math.hypot(dx, dy);
  if (length < 0.5) [dx, dy, length] = [1.5, 0, 1.5];
  const nx = -dy / length;
  const ny = dx / length;
  const bristles = Math.max(5, Math.min(130, Math.round(size / 1.8)));
  c.strokeStyle = c.fillStyle = color;
  c.lineCap = 'butt';
  for (let i = 0; i < bristles; i++) {
    const across = i / (bristles - 1) - 0.5;
    const hold = grainAt(i + bristles);
    // The same bristles miss the paper all along the stroke, so streaks run on.
    if (grainAt(i * 3 + 1) < Math.abs(across) * 0.55) continue;
    const off = across * size + (grainAt(i + 7) - 0.5) * 2.4;
    c.globalAlpha = Math.min(1, alpha * (0.3 + hold * 1.2) * (1 - Math.abs(across) * 0.8));
    c.lineWidth = 1.2 + grainAt(i) * 2.2;
    c.beginPath();
    c.moveTo(a[0] + nx * off, a[1] + ny * off);
    c.lineTo(a[0] + dx + nx * off, a[1] + dy + ny * off);
    c.stroke();
  }
  for (let i = 0; i < bristles / 7; i++) {
    const off = (random() - 0.5) * size * 1.35;
    const u = random();
    const grit = 0.6 + random() * random() * 2.8;
    c.globalAlpha = alpha * random();
    c.fillRect(a[0] + dx * u + nx * off, a[1] + dy * u + ny * off, grit, grit);
  }
  c.globalAlpha = 1;
}

/** A gesture stroke in box units (0 to 1); width is a fraction of the box's short side. */
export interface Stroke {
  path: [Pt, Pt, Pt, Pt];
  width: number;
  color: string;
  alpha: number;
  delay?: number;
  duration?: number;
}

export function bezier([p0, p1, p2, p3]: Stroke['path'], t: number): Pt {
  const m = 1 - t;
  const at = (k: 0 | 1) => m * m * m * p0[k] + 3 * m * m * t * p1[k] + 3 * m * t * t * p2[k] + t * t * t * p3[k];
  return [at(0), at(1)];
}

/** Paper tooth used to break up large type, set once as a CSS mask. */
export function setTooth() {
  const root = document.documentElement;
  if (root.style.getPropertyValue('--tooth')) return;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 220;
  const c = canvas.getContext('2d');
  if (!c) return;
  const data = c.createImageData(220, 220);
  const random = seeded(9);
  for (let i = 0; i < data.data.length; i += 4) {
    const v = random();
    data.data[i + 3] = v < 0.035 ? 120 : v < 0.14 ? 215 : 255;
  }
  c.putImageData(data, 0, 0);
  root.style.setProperty('--tooth', `url(${canvas.toDataURL()})`);
  // A rougher tooth for the drawn marks, where the paper shows through.
  for (let i = 0; i < data.data.length; i += 4) {
    const v = random();
    data.data[i + 3] = v < 0.2 ? 25 : v < 0.45 ? 150 : 255;
  }
  c.putImageData(data, 0, 0);
  root.style.setProperty('--grit', `url(${canvas.toDataURL()})`);
}
