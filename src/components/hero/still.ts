// The seeded first paint. Same composition as the room: charcoal wall, bone
// wordmark left, curled sheet right, dust already swept along a diagonal.

import type { Grains } from '../../lib/dust';
import { DUST, drawStill } from '../../lib/dust';
import { createCharcoalRoomTexture } from '../../lib/charcoalRoom';
import { createCharcoalSheetTexture } from '../../lib/charcoalSheet';
import type { HeroLayout } from '../../lib/heroTextures';
import { paperPointToScreen, paperScreenRect } from '../../lib/heroTextures';

function paintRoom(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.drawImage(createCharcoalRoomTexture(), 0, 0, w, h);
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

type PaperPoint = readonly [number, number];

export function paintPaper(ctx: CanvasRenderingContext2D, layout: HeroLayout, curl = layout.restCurl) {
  const rect = paperScreenRect(layout);
  const box = layout.paper;
  const angle = Math.atan2(
    paperPointToScreen(layout, box.w / 2, box.h / 2).y - paperPointToScreen(layout, -box.w / 2, box.h / 2).y,
    paperPointToScreen(layout, box.w / 2, box.h / 2).x - paperPointToScreen(layout, -box.w / 2, box.h / 2).x,
  );
  const w = rect.width;
  const h = rect.height;
  const radius = layout.curlRadius / box.w * w;
  const thetaMax = Math.max(0.0001, curl * 2.75);
  const bendRadius = radius / thetaMax;
  const diagonal = Math.SQRT1_2;

  // Project the same cylindrical bend used by the paper shader.
  const project = (x: number, y: number): PaperPoint => {
    const distance = (x + h - y) * diagonal;
    if (distance >= radius) return [x, y];
    const travel = radius - distance;
    const theta = travel / bendRadius;
    const shift = (travel - bendRadius * Math.sin(theta)) * diagonal;
    return [x + shift, y - shift];
  };
  const trace = (points: Array<[number, number]>) => {
    ctx.beginPath();
    points.forEach(([x, y], index) => {
      const next = points[(index + 1) % points.length];
      for (let step = 0; step < 32; step++) {
        const t = step / 32;
        const [px, py] = project(x + (next[0] - x) * t, y + (next[1] - y) * t);
        if (index === 0 && step === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
    });
    ctx.closePath();
  };

  ctx.save();
  ctx.translate(rect.left + w / 2, rect.top + h / 2);
  ctx.rotate(angle);
  ctx.translate(-w / 2, -h / 2);

  const perimeter: Array<[number, number]> = [[0, 0], [w, 0], [w, h], [0, h]];
  ctx.save();
  trace(perimeter);
  ctx.shadowColor = 'rgba(0,0,0,0.72)';
  ctx.shadowBlur = Math.min(w, h) * 0.12;
  ctx.shadowOffsetX = w * 0.035;
  ctx.shadowOffsetY = h * 0.045;
  ctx.fillStyle = '#24231f';
  ctx.fill();
  ctx.restore();

  ctx.save();
  trace(perimeter);
  ctx.clip();
  ctx.drawImage(createCharcoalSheetTexture(), 0, 0, w, h);
  const light = ctx.createLinearGradient(0, 0, w * 0.86, h);
  light.addColorStop(0, 'rgba(255,251,241,0.15)');
  light.addColorStop(0.48, 'rgba(255,251,241,0)');
  light.addColorStop(1, 'rgba(42,39,34,0.16)');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);

  // The ink is visible on the front when the lifted corner opens.
  const ink = Math.max(0, Math.min(1, (curl - 0.28) / 0.32));
  if (ink > 0) {
    ctx.save();
    ctx.globalAlpha *= ink * ink * (3 - 2 * ink);
    ctx.translate(w * 0.74, h * 0.15);
    ctx.rotate(-0.035);
    const size = Math.min(w * 0.052, h * 0.042);
    ctx.fillStyle = '#1f1e1b';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `400 ${size.toFixed(1)}px "Caveat Variable", "Caveat", cursive`;
    ctx.fillText('there is more', 0, -size * 0.63, w * 0.42);
    ctx.fillText('on the other side', 0, size * 0.48, w * 0.42);
    ctx.restore();
  }
  ctx.restore();

  // Past the tangent, the underside turns toward the viewer.
  const turn = radius * (1 - Math.PI / (2 * thetaMax));
  if (turn > 0) {
    const reach = Math.min(turn / diagonal, w, h);
    const underside: Array<[number, number]> = [[0, h], [reach, h], [0, h - reach]];
    ctx.save();
    trace(underside);
    ctx.clip();
    const back = ctx.createLinearGradient(0, h - reach, reach * 0.8, h);
    back.addColorStop(0, '#b8af9e');
    back.addColorStop(0.23, '#ddd5c5');
    back.addColorStop(0.55, '#f4eee0');
    back.addColorStop(0.79, '#e8e0d1');
    back.addColorStop(1, '#aaa190');
    ctx.fillStyle = back;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  trace(perimeter);
  ctx.strokeStyle = 'rgba(222,213,195,0.23)';
  ctx.lineWidth = Math.max(0.65, w * 0.002);
  ctx.stroke();
  ctx.restore();
}
// Match the soft radial falloff of the WebGL point shader using a cached sprite.
let dustSprite: HTMLCanvasElement | undefined;
function getDustSprite() {
  if (dustSprite) return dustSprite;
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 32;
  const context = sprite.getContext("2d");
  if (!context) return null;
  const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const edge = Math.max(0, Math.min(1, (t * 0.5 - 0.06) / 0.44));
    const alpha = 1 - edge * edge * (3 - 2 * edge);
    gradient.addColorStop(t, "rgba(112,107,97," + alpha + ")");
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, 32, 32);
  dustSprite = sprite;
  return sprite;
}
function paintSoftDust(ctx: CanvasRenderingContext2D, grains: Grains, sim: Parameters<typeof drawStill>[2], w: number, h: number, sparse: boolean) {
  const sprite = getDustSprite();
  if (!sprite) return;
  const aspect = w / h;
  const diagonal = Math.sqrt(aspect * aspect + 1);
  for (let i = 0; i < grains.count; i++) {
    let x = grains.home[i * 2];
    let y = grains.home[i * 2 + 1];
    for (const point of sim.trail) {
      const dx = (x - point.x) * aspect;
      const dy = y - point.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= point.radius || distance < 0.0001) continue;
      const push = (1 - distance / point.radius) * point.strength * DUST.pushDistance;
      x += dx / distance * push * 0.5;
      y += dy / distance * push;
    }
    const band = Math.abs(x * aspect + y - 1) / diagonal;
    if (band < 0.075) continue;
    if (band < 0.17) {
      const edge = (band - 0.075) / 0.095;
      x += (x - 0.5) * 0.08 * (1 - edge);
      y += (y - 0.5) * 0.08 * (1 - edge);
    }
    const depth = grains.depth[i];
    const distance = 6.4 - (-1.9 + 4.3 * depth);
    const size = grains.size[i] * 5.4 / Math.max(1.4, distance);
    ctx.globalAlpha = grains.alpha[i] * 0.8 * (sparse ? 0.7 : 1);
    ctx.drawImage(sprite, x * w - size / 2, y * h - size / 2, size, size);
  }
  ctx.globalAlpha = 1;
}

export function paintHeroStill(
  canvas: HTMLCanvasElement,
  layout: HeroLayout,
  grains: Grains,
  sim: Parameters<typeof drawStill>[2],
  options: { sparse?: boolean; backdropOnly?: boolean; showWordmark?: boolean; omitPaper?: boolean; curl?: number } = {},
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
  if (options.showWordmark !== false) paintWordmark(ctx, layout);
  if (!options.omitPaper) paintPaper(ctx, layout, options.curl);
  if (!options.backdropOnly) {
    paintSoftDust(ctx, grains, sim, w, h, options.sparse ?? false);
  }

  // The shared CSS vignette sits above both the canvas and WebGL scenes.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
