// Layout and texture numbers shared by the 2D still and the lazy WebGL scene.
// Nothing here imports three, so the still can paint before the 3D chunk lands.
import { createCharcoalSheetTexture } from './charcoalSheet';

export const HERO_CAM = { fov: 42, z: 6.4 } as const;
const TAN_HALF = Math.tan((HERO_CAM.fov * Math.PI) / 360);

export const WORD_TEX = { w: 2048, h: 620 } as const;
export const NOTE_TEX = { w: 900, h: 600 } as const;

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
  const mobile = width <= 720 || aspect < 0.76;

  if (mobile) {
    const wordW = Math.min(viewW * 0.92, viewH * 0.58);
    const wordH = wordW * (WORD_TEX.h / WORD_TEX.w);
    const paperW = Math.min(viewW * 0.72, viewH * 0.43);
    const paperH = paperW * 1.29;
    return {
      width,
      height,
      aspect,
      mobile,
      viewH,
      viewW,
      word: { x: 0, y: viewH * 0.31, z: 0, w: wordW, h: wordH, rotY: 0 },
      paper: { x: 0, y: -viewH * 0.07, z: 0, w: paperW, h: paperH, rotY: 0.05 },
      curlRadius: paperW * 0.62,
      restCurl: 0.74,
      hoverCurl: 1,
    };
  }

  const roomW = Math.min(viewW, viewH * 2.2);
  const wordW = roomW * 0.50;
  const wordH = wordW * (WORD_TEX.h / WORD_TEX.w);
  const paperW = Math.min(roomW * 0.34, viewH * 0.54);
  const paperH = paperW * 1.29;
  return {
    width,
    height,
    aspect,
    mobile,
    viewH,
    viewW,
    word: { x: -roomW / 2 + roomW * 0.045 + wordW / 2, y: 0.02, z: 0, w: wordW, h: wordH, rotY: -0.05 },
    paper: { x: roomW * 0.27, y: 0.02, z: 0.02, w: paperW, h: paperH, rotY: 0.16 },
    curlRadius: paperW * 0.58,
    restCurl: 0.62,
    hoverCurl: 0.98,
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
  return createCharcoalSheetTexture();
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
  ctx.fillStyle = '#211f1c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 150px "Caveat Variable", "Caveat", cursive';
  ctx.fillText('there is more', 0, -84);
  ctx.fillText('on the other side', 0, 88);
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
