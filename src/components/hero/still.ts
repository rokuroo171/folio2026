// The seeded first paint. Same composition as the room: charcoal wall, bone
// wordmark left, curled sheet right, dust already swept along a diagonal.

import type { Grains } from '../../lib/dust';
import { drawStill } from '../../lib/dust';
import type { HeroLayout } from '../../lib/heroTextures';
import { PAPER_TEX, paperPointToScreen, paperScreenRect } from '../../lib/heroTextures';

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function paintRoom(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#0b0b0a';
  ctx.fillRect(0, 0, w, h);

  const wall = ctx.createRadialGradient(w * 0.44, h * 0.4, 0, w * 0.48, h * 0.46, Math.max(w, h) * 0.78);
  wall.addColorStop(0, '#201f1c');
  wall.addColorStop(0.42, '#171614');
  wall.addColorStop(0.78, '#111110');
  wall.addColorStop(1, '#0b0b0a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);

  const left = ctx.createLinearGradient(0, 0, w * 0.28, 0);
  left.addColorStop(0, 'rgba(8,8,7,0.72)');
  left.addColorStop(1, 'rgba(8,8,7,0)');
  ctx.fillStyle = left;
  ctx.fillRect(0, 0, w * 0.28, h);

  const right = ctx.createLinearGradient(w, 0, w * 0.72, 0);
  right.addColorStop(0, 'rgba(8,8,7,0.66)');
  right.addColorStop(1, 'rgba(8,8,7,0)');
  ctx.fillStyle = right;
  ctx.fillRect(w * 0.72, 0, w * 0.28, h);

  const light = ctx.createRadialGradient(w * 0.3, h * 0.46, 0, w * 0.3, h * 0.46, w * 0.36);
  light.addColorStop(0, 'rgba(241,238,231,0.05)');
  light.addColorStop(0.5, 'rgba(241,238,231,0.02)');
  light.addColorStop(1, 'rgba(241,238,231,0)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);

  const sheetLight = ctx.createRadialGradient(w * 0.735, h * 0.46, 0, w * 0.735, h * 0.46, w * 0.24);
  sheetLight.addColorStop(0, 'rgba(241,238,231,0.07)');
  sheetLight.addColorStop(0.55, 'rgba(241,238,231,0.02)');
  sheetLight.addColorStop(1, 'rgba(241,238,231,0)');
  ctx.fillStyle = sheetLight;
  ctx.fillRect(0, 0, w, h);

  // floor falloff and wall meets floor
  const floor = ctx.createLinearGradient(0, h * 0.8, 0, h);
  floor.addColorStop(0, 'rgba(7,7,6,0)');
  floor.addColorStop(1, 'rgba(7,7,6,0.75)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, h * 0.8, w, h * 0.2);

  const rand = seeded(4141);
  for (let i = 0; i < 2600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const a = 0.012 + rand() * 0.03;
    ctx.fillStyle = `rgba(241,238,231,${a.toFixed(3)})`;
    ctx.fillRect(x, y, rand() > 0.9 ? 2 : 1, 1);
  }
}

function paintWordmark(ctx: CanvasRenderingContext2D, layout: HeroLayout) {
  const { word } = layout;
  const screenW = (word.w / layout.viewW) * layout.width;
  const cx = ((word.x / (layout.viewW / 2) + 1) / 2) * layout.width;
  const cy = ((1 - word.y / (layout.viewH / 2)) / 2) * layout.height;

  const text = 'rakka.';
  let size = 400;
  ctx.font = `700 ${size}px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif`;
  const measure = ctx.measureText(text).width || 1;
  size = (size * (screenW * 0.965)) / measure;
  ctx.font = `700 ${size}px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const grad = ctx.createLinearGradient(0, cy - screenW * 0.16, 0, cy + screenW * 0.16);
  grad.addColorStop(0, '#f6f3eb');
  grad.addColorStop(0.72, '#f1eee7');
  grad.addColorStop(1, '#e2ddd1');
  ctx.fillStyle = grad;
  ctx.fillText(text, cx, cy);
}

function paintPaper(ctx: CanvasRenderingContext2D, layout: HeroLayout) {
  const rect = paperScreenRect(layout);
  const box = layout.paper;
  const angle = Math.atan2(
    paperPointToScreen(layout, box.w / 2, box.h / 2).y - paperPointToScreen(layout, -box.w / 2, box.h / 2).y,
    paperPointToScreen(layout, box.w / 2, box.h / 2).x - paperPointToScreen(layout, -box.w / 2, box.h / 2).x,
  );
  const w = rect.width;
  const h = rect.height;
  const cx = rect.left + w / 2;
  const cy = rect.top + h / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.translate(-w / 2, -h / 2);

  // soft shadow on the wall
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = Math.min(w, h) * 0.09;
  ctx.shadowOffsetX = w * 0.02;
  ctx.shadowOffsetY = h * 0.03;
  ctx.fillStyle = '#e9e5dc';
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  const body = ctx.createLinearGradient(0, 0, w * 0.85, h);
  body.addColorStop(0, '#f5f2ea');
  body.addColorStop(0.55, '#eeeae1');
  body.addColorStop(1, '#e1dcd0');
  ctx.fillStyle = body;
  ctx.fillRect(0, 0, w, h);

  // paper grain
  const rand = seeded(8080);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const a = 0.015 + rand() * 0.035;
    ctx.fillStyle = `rgba(80,74,64,${a.toFixed(3)})`;
    ctx.fillRect(x, y, 1, 1);
  }

  const edge = ctx.createLinearGradient(0, 0, 0, h);
  edge.addColorStop(0, 'rgba(28,25,21,0.06)');
  edge.addColorStop(0.08, 'rgba(28,25,21,0)');
  edge.addColorStop(0.92, 'rgba(28,25,21,0)');
  edge.addColorStop(1, 'rgba(28,25,21,0.16)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);

  // corner curl: crease, lifted flap, rim light and crease shadow
  const f = Math.min(w, h) * 0.42;
  const axisL: [number, number] = [0, h - f * 0.96];
  const axisR: [number, number] = [f * 1.08, h - f * 0.02];

  // shadow cast by the flap onto the sheet
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(axisL[0], axisL[1]);
  ctx.lineTo(axisR[0], axisR[1]);
  ctx.lineTo(axisR[0] + f * 0.14, h - f * 0.42);
  ctx.lineTo(f * 0.18, h - f * 0.12);
  ctx.closePath();
  ctx.filter = `blur(${Math.round(f * 0.12)}px)`;
  ctx.fillStyle = 'rgba(55,50,42,0.28)';
  ctx.fill();
  ctx.filter = 'none';
  ctx.restore();

  // the hole the lifted corner leaves behind
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h - f * 0.14);
  ctx.quadraticCurveTo(f * 0.08, h - f * 0.06, f * 0.2, h);
  ctx.closePath();
  ctx.fillStyle = 'rgba(20,18,15,0.8)';
  ctx.fill();

  const flap = ctx.createLinearGradient(0, h - f, f * 0.95, h);
  flap.addColorStop(0, '#c9c3b5');
  flap.addColorStop(0.24, '#e7e2d6');
  flap.addColorStop(0.52, '#f4f1e9');
  flap.addColorStop(0.8, '#faf7f0');
  flap.addColorStop(1, '#efebe1');
  ctx.beginPath();
  ctx.moveTo(axisL[0], axisL[1]);
  ctx.bezierCurveTo(f * 0.18, h - f * 0.62, f * 0.52, h - f * 0.26, f * 0.98, h - f * 0.03);
  ctx.bezierCurveTo(f * 0.86, h + f * 0.09, f * 0.36, h + f * 0.06, 0, h);
  ctx.closePath();
  ctx.fillStyle = flap;
  ctx.fill();

  // warm bounce on the underside
  ctx.save();
  ctx.clip();
  const bounce = ctx.createRadialGradient(f * 0.22, h - f * 0.18, 0, f * 0.22, h - f * 0.18, f * 0.7);
  bounce.addColorStop(0, 'rgba(255,251,240,0.5)');
  bounce.addColorStop(1, 'rgba(255,251,240,0)');
  ctx.fillStyle = bounce;
  ctx.fillRect(0, h - f, f * 1.1, f * 1.15);
  ctx.restore();

  // crease line
  ctx.beginPath();
  ctx.moveTo(axisL[0] + 1, axisL[1] + 1);
  ctx.lineTo(axisR[0], axisR[1]);
  ctx.strokeStyle = 'rgba(62,57,48,0.42)';
  ctx.lineWidth = Math.max(1, f * 0.014);
  ctx.stroke();

  // rim along the lifted edge
  ctx.beginPath();
  ctx.moveTo(axisL[0], axisL[1]);
  ctx.bezierCurveTo(f * 0.18, h - f * 0.62, f * 0.52, h - f * 0.26, f * 0.98, h - f * 0.03);
  ctx.strokeStyle = 'rgba(255,253,246,0.55)';
  ctx.lineWidth = Math.max(1, f * 0.008);
  ctx.stroke();

  // the handwritten note, drawn over the curled corner the way the 3D scene
  // billboards its note plane there
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();

  const noteSize = Math.max(11, w * 0.081);
  ctx.translate(w * 0.33, h * 0.8 + noteSize * 0.18);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#2d2b27';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 ${noteSize.toFixed(1)}px "Caveat Variable", "Caveat", cursive`;
  ctx.fillText('there is more', 0, -noteSize * 0.7);
  ctx.fillText('on the other side', 0, noteSize * 0.43);
  ctx.restore();

  ctx.restore();
}

export function paintHeroStill(
  canvas: HTMLCanvasElement,
  layout: HeroLayout,
  grains: Grains,
  sim: Parameters<typeof drawStill>[2],
  options: { sparse?: boolean } = {},
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = window.innerWidth;
  const h = window.innerHeight;
  const pxW = Math.round(w * dpr);
  const pxH = Math.round(h * dpr);
  if (canvas.width !== pxW) canvas.width = pxW;
  if (canvas.height !== pxH) canvas.height = pxH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, pxW, pxH);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  paintRoom(ctx, w, h);
  paintWordmark(ctx, layout);
  paintPaper(ctx, layout);
  drawStill(ctx, grains, sim, w, h, dpr, { sparse: options.sparse, swept: true });

  const vignette = ctx.createRadialGradient(w * 0.5, h * 0.46, Math.min(w, h) * 0.2, w * 0.5, h * 0.48, Math.max(w, h) * 0.72);
  vignette.addColorStop(0, 'rgba(14,14,13,0)');
  vignette.addColorStop(0.62, 'rgba(14,14,13,0.14)');
  vignette.addColorStop(0.86, 'rgba(14,14,13,0.48)');
  vignette.addColorStop(1, 'rgba(14,14,13,0.82)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  const top = ctx.createLinearGradient(0, 0, 0, h * 0.16);
  top.addColorStop(0, 'rgba(10,10,9,0.55)');
  top.addColorStop(1, 'rgba(10,10,9,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, w, h * 0.16);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// Only used to keep the texture constants referenced; paper aspect comes from
// the shared layout, not the raw texture.
export const PAPER_ASPECT = PAPER_TEX.h / PAPER_TEX.w;
