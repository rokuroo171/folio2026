// Generated original marks: grain tiles, torn clip paths and rough sketch
// strokes. Nothing here is derived from the owner's render; it is all drawn
// by code, which the brief allows as its own material.

export const INK = '#1a1a18';
export const PAPER = '#f4eee1';

export function makeGrainTile(dark: boolean, size = 160): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const a = 0.02 + Math.random() * 0.05;
    ctx.fillStyle = dark ? `rgba(14, 14, 13, ${a})` : `rgba(239, 233, 220, ${a})`;
    ctx.fillRect(x, y, Math.random() < 0.85 ? 1 : 2, Math.random() < 0.85 ? 1 : 2);
  }
  return canvas.toDataURL('image/png');
}

export function paintBodyGrain() {
  document.body.style.backgroundImage = `url(${makeGrainTile(false)})`;
}

function rand(amount: number): number {
  return (Math.random() * 2 - 1) * amount;
}

// A torn top edge as two interpolable clip-path polygons with the same
// point count, so GSAP can tween the section from hidden to torn-in.
export function tornClipPair(points = 12, jag = 7): { hidden: string; shown: string } {
  const jitter: number[] = [];
  for (let i = 0; i <= points; i++) jitter.push(rand(jag));
  const edge = (base: number) =>
    Array.from({ length: points + 1 }, (_, i) => `${((i / points) * 100).toFixed(2)}% ${(base + jitter[i]).toFixed(2)}%`).join(', ');
  return {
    shown: `polygon(${edge(0)}, 100% 100%, 0% 100%)`,
    hidden: `polygon(${edge(112)}%, 100% 100%, 0% 100%)`,
  };
}

// A torn edge all the way around, for paper scraps.
export function tornBoxClip(points = 5, jag = 4): string {
  const top: string[] = [];
  const right: string[] = [];
  const bottom: string[] = [];
  const left: string[] = [];
  for (let i = 0; i <= points; i++) {
    const t = (i / points) * 100;
    top.push(`${t.toFixed(1)}% ${rand(jag).toFixed(1)}%`);
    bottom.push(`${t.toFixed(1)}% ${(100 + rand(jag)).toFixed(1)}%`);
  }
  for (let i = 1; i < points; i++) {
    const t = (i / points) * 100;
    right.push(`${(100 + rand(jag)).toFixed(1)}% ${t.toFixed(1)}%`);
    left.push(`${rand(jag).toFixed(1)}% ${t.toFixed(1)}%`);
  }
  return `polygon(${[...top, ...right, ...bottom.reverse(), ...left.reverse()].join(', ')})`;
}

export function roughLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  passes = 2,
) {
  for (let i = 0; i < passes; i++) {
    ctx.beginPath();
    ctx.moveTo(x1 + rand(1.4), y1 + rand(1.4));
    ctx.quadraticCurveTo(
      (x1 + x2) / 2 + rand(2.6),
      (y1 + y2) / 2 + rand(2.6),
      x2 + rand(1.4),
      y2 + rand(1.4),
    );
    ctx.stroke();
  }
}

export function roughRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const o = 4;
  roughLine(ctx, x - o, y, x + w + o, y);
  roughLine(ctx, x + w, y - o, x + w, y + h + o);
  roughLine(ctx, x + w + o, y + h, x - o, y + h);
  roughLine(ctx, x, y + h + o, x, y - o);
}

export function roughStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.42;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
  }
  for (let i = 0; i < 10; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % 10];
    roughLine(ctx, x1, y1, x2, y2, 1);
  }
}

export function scribble(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, lines: number) {
  for (let i = 0; i < lines; i++) {
    const yy = y + i * 9;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.quadraticCurveTo(x + w * 0.3, yy + rand(2), x + w * 0.55, yy);
    ctx.quadraticCurveTo(x + w * 0.8, yy - rand(2), x + w, yy);
    ctx.stroke();
  }
}
