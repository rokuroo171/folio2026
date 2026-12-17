// Layout and texture numbers shared by the 2D still and the lazy WebGL scene.
// Nothing here imports three, so the still can paint before the 3D chunk lands.

export const HERO_CAM = { fov: 42, z: 6.4 } as const;
const TAN_HALF = Math.tan((HERO_CAM.fov * Math.PI) / 360);

export const WORD_TEX = { w: 2048, h: 620 } as const;
export const PAPER_TEX = { w: 1024, h: 1320 } as const;
export const NOTE_TEX = { w: 1200, h: 420 } as const;

export interface HeroBox {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  rotY: number;
}

export interface HeroLayout {
  width: number;
  height: number;
  aspect: number;
  mobile: boolean;
  viewH: number;
  viewW: number;
  word: HeroBox;
  paper: HeroBox;
  curlRadius: number;
  restCurl: number;
  hoverCurl: number;
}

export function heroLayout(width: number, height: number): HeroLayout {
  const aspect = width / Math.max(1, height);
  const viewH = 2 * HERO_CAM.z * TAN_HALF;
  const viewW = viewH * aspect;
  const mobile = width <= 720 || aspect < 0.92;

  if (mobile) {
    const wordW = viewW * 0.86;
    const wordH = wordW * (WORD_TEX.h / WORD_TEX.w);
    const paperW = viewW * 0.68;
    const paperH = paperW * 1.31;
    return {
      width,
      height,
      aspect,
      mobile,
      viewH,
      viewW,
      word: { x: 0, y: 1.1, z: 0, w: wordW, h: wordH, rotY: 0 },
      paper: { x: 0.04, y: -0.66, z: 0, w: paperW, h: paperH, rotY: 0.06 },
      curlRadius: paperW * 0.58,
      restCurl: 0.46,
      hoverCurl: 0.94,
    };
  }

  const wordW = viewW * 0.47;
  const wordH = wordW * (WORD_TEX.h / WORD_TEX.w);
  const paperW = viewW * 0.285;
  const paperH = paperW * 1.29;
  return {
    width,
    height,
    aspect,
    mobile,
    viewH,
    viewW,
    word: { x: -viewW / 2 + viewW * 0.04 + wordW / 2, y: 0.02, z: 0, w: wordW, h: wordH, rotY: -0.05 },
    paper: { x: viewW * 0.275, y: 0.02, z: 0.02, w: paperW, h: paperH, rotY: 0.16 },
    curlRadius: paperW * 0.58,
    restCurl: 0.46,
    hoverCurl: 0.94,
  };
}

export interface ScreenPoint {
  x: number;
  y: number;
}

// Project a local point on the paper (x right, y up, origin top-left in texture
// terms) to screen pixels. Used to place the tap zone over the curled corner.
export function paperPointToScreen(
  layout: HeroLayout,
  localX: number,
  localY: number,
): ScreenPoint {
  const box = layout.paper;
  const cos = Math.cos(box.rotY);
  const sin = Math.sin(box.rotY);
  const wx = box.x + localX * cos;
  const wy = box.y + localY;
  const wz = box.z - localX * sin;
  const depth = HERO_CAM.z - wz;
  const ndcX = wx / (depth * TAN_HALF * layout.aspect);
  const ndcY = wy / (depth * TAN_HALF);
  return {
    x: ((ndcX + 1) / 2) * layout.width,
    y: ((1 - ndcY) / 2) * layout.height,
  };
}

export function paperCornerScreen(layout: HeroLayout): ScreenPoint {
  const box = layout.paper;
  return paperPointToScreen(layout, -box.w * 0.5 + box.w * 0.16, -box.h * 0.5 + box.h * 0.15);
}

export function paperScreenRect(layout: HeroLayout) {
  const box = layout.paper;
  const corners = [
    paperPointToScreen(layout, -box.w / 2, -box.h / 2),
    paperPointToScreen(layout, box.w / 2, -box.h / 2),
    paperPointToScreen(layout, -box.w / 2, box.h / 2),
    paperPointToScreen(layout, box.w / 2, box.h / 2),
  ];
  const xs = corners.map((p) => p.x);
  const ys = corners.map((p) => p.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
}

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWordmarkTexture(): HTMLCanvasElement {
  const { w, h } = WORD_TEX;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const text = 'rakka.';
  let size = 560;
  ctx.font = `700 ${size}px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif`;
  const measured = ctx.measureText(text).width || 1;
  size = Math.floor(size * ((w * 0.965) / measured));
  ctx.font = `700 ${size}px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#f5f2ea');
  grad.addColorStop(0.72, '#f1eee7');
  grad.addColorStop(1, '#e4dfd3');
  ctx.fillStyle = grad;
  ctx.fillText(text, w / 2, h * 0.53);
  return canvas;
}

export function createPaperTexture(): HTMLCanvasElement {
  const { w, h } = PAPER_TEX;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const rand = seeded(20261217);

  ctx.fillStyle = '#efece4';
  ctx.fillRect(0, 0, w, h);

  const wash = ctx.createRadialGradient(w * 0.3, h * 0.22, 0, w * 0.3, h * 0.22, h * 0.85);
  wash.addColorStop(0, 'rgba(255,253,246,0.55)');
  wash.addColorStop(0.6, 'rgba(255,253,246,0.08)');
  wash.addColorStop(1, 'rgba(90,84,74,0.12)');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, w, h);

  const corner = ctx.createRadialGradient(w * 0.04, h * 0.98, 0, w * 0.04, h * 0.98, h * 0.55);
  corner.addColorStop(0, 'rgba(76,70,60,0.16)');
  corner.addColorStop(1, 'rgba(76,70,60,0)');
  ctx.fillStyle = corner;
  ctx.fillRect(0, 0, w, h);

  // paper fibre
  for (let i = 0; i < 2400; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 2 + rand() * 16;
    const a = rand() * Math.PI;
    ctx.strokeStyle = `rgba(84,78,68,${0.012 + rand() * 0.03})`;
    ctx.lineWidth = 0.6 + rand();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  // faint mottling
  for (let i = 0; i < 260; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 6 + rand() * 46;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const dark = rand() > 0.5;
    g.addColorStop(0, dark ? 'rgba(96,89,77,0.035)' : 'rgba(255,253,247,0.05)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // a gentle crease left by handling
  ctx.strokeStyle = 'rgba(104,97,84,0.09)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.2);
  ctx.bezierCurveTo(w * 0.42, h * 0.24, w * 0.7, h * 0.18, w * 0.97, h * 0.21);
  ctx.stroke();

  // edge bite
  const edges: Array<[number, number, number, number]> = [
    [0, 0, w, 0],
    [0, h, w, h],
    [0, 0, 0, h],
    [w, 0, w, h],
  ];
  for (const [x0, y0, x1, y1] of edges) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, 'rgba(20,18,15,0.1)');
    g.addColorStop(0.03, 'rgba(20,18,15,0)');
    g.addColorStop(0.97, 'rgba(20,18,15,0)');
    g.addColorStop(1, 'rgba(20,18,15,0.1)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  return canvas;
}

export function createNoteTexture(): HTMLCanvasElement {
  const { w, h } = NOTE_TEX;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.035);
  ctx.fillStyle = '#2d2b27';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 96px "Caveat Variable", "Caveat", cursive';
  ctx.fillText('there is more', 0, -92);
  ctx.fillText('on the other side', 0, 34);
  ctx.restore();
  return canvas;
}

export function createSoftTexture(inner: string, outer: string, size = 512): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.55, inner.replace(/[\d.]+\)$/, '0.35)'));
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}
