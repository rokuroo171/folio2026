// Shared hero generators. THREE-free so the still composite can use them
// before the lazy WebGL chunk loads. The 2D still and the 3D scene draw the
// same picture from these numbers: same camera spec, same plane stack.

export const HERO = {
  cameraZ: 7,
  fov: 40,
  tilt: -0.026,
  art: { width: 3.75, height: 5, z: 0 },
  smoke: [
    { size: 7.2, z: -1.4, opacity: 0.5 },
    { size: 6.1, z: -0.6, opacity: 0.35 },
  ],
  band: { width: 6.8, height: 1.7, z: 0.85, y: -1.1 },
  type: { width: 4.8, height: 1.2, z: 0.95, y: -1.05 },
  pixels: [
    { size: 4.6, z: 1.1, opacity: 0.5 },
    { size: 3.8, z: 1.4, opacity: 0.35 },
  ],
} as const;

export function frustumHeightAt(z: number): number {
  const distance = HERO.cameraZ - z;
  return 2 * distance * Math.tan((HERO.fov * Math.PI) / 360);
}

export function planePixelHeight(unitsHeight: number, z: number, viewportHeight: number): number {
  return (unitsHeight / frustumHeightAt(z)) * viewportHeight;
}

export function planePixelWidth(unitsWidth: number, z: number, viewportWidth: number, aspect: number): number {
  const frustumWidth = frustumHeightAt(z) * aspect;
  return (unitsWidth / frustumWidth) * viewportWidth;
}

// The whole drawing must never crop, so on narrow viewports the art plane
// shrinks to fit the frustum width with a small margin.
export function artScaleFor(aspect: number): number {
  const frustumWidth = frustumHeightAt(HERO.art.z) * aspect;
  return Math.min(1, (frustumWidth * 0.94) / HERO.art.width);
}

export function typeScaleFor(aspect: number): { w: number; h: number } {
  const frustumWidth = frustumHeightAt(HERO.type.z) * aspect;
  const scale = Math.min(1, (frustumWidth * 0.92) / HERO.type.width);
  return { w: HERO.type.width * scale, h: HERO.type.height * scale };
}

export function bandScaleFor(aspect: number): { w: number; h: number } {
  const frustumWidth = frustumHeightAt(HERO.band.z) * aspect;
  const scale = Math.min(1, (frustumWidth * 1.04) / HERO.band.width);
  return { w: HERO.band.width * scale, h: HERO.band.height * scale };
}

export function createSmokeCanvas(size = 256): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 8 + Math.random() * 40;
    const alpha = 0.02 + Math.random() * 0.08;
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(239, 233, 220, ${alpha})`);
    grad.addColorStop(1, 'rgba(239, 233, 220, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 60; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 30 + Math.random() * 90;
    const h = 0.6 + Math.random() * 1.6;
    ctx.fillStyle = `rgba(239, 233, 220, ${0.015 + Math.random() * 0.035})`;
    ctx.fillRect(x, y, w, h);
  }
  return canvas;
}

export function createPixelCanvas(size = 256): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const block = 4;
  for (let y = 0; y < size; y += block) {
    for (let x = 0; x < size; x += block) {
      if (Math.random() < 0.82) continue;
      const nx = x / size - 0.5;
      const ny = y / size - 0.5;
      const inCenter = Math.abs(nx) < 0.28 && Math.abs(ny) < 0.34;
      if (inCenter && Math.random() > 0.12) continue;
      const brightness = 0.7 + Math.random() * 0.3;
      const r = Math.round(239 * brightness);
      const g = Math.round(233 * brightness);
      const b = Math.round(220 * brightness);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.15 + Math.random() * 0.35})`;
      ctx.fillRect(x, y, block * (1 + Math.floor(Math.random() * 2)), block * (1 + Math.floor(Math.random() * 2)));
    }
  }
  return canvas;
}

export function createTypeCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const text = 'rakka.';
  let fontSize = 380;
  ctx.font = `600 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  const width = ctx.measureText(text).width;
  fontSize = Math.floor(fontSize * ((canvas.width * 0.94) / width));
  ctx.font = `600 ${fontSize}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#efe9dc';
  ctx.fillText(text, canvas.width * 0.03, canvas.height * 0.54);
  return canvas;
}

export function createBandCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const red = '#a4282e';
  const step = 16;
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  for (let x = 0; x <= canvas.width; x += step) {
    ctx.lineTo(x, 44 + Math.random() * 26);
  }
  for (let x = canvas.width; x >= 0; x -= step) {
    ctx.lineTo(x, 196 + Math.random() * 22);
  }
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#7c1c21';
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * canvas.width;
    const y = 60 + Math.random() * 140;
    ctx.fillRect(x, y, 20 + Math.random() * 60, 3 + Math.random() * 9);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#0e0e0d';
  for (let i = 0; i < 3; i++) {
    const x = 80 + Math.random() * (canvas.width - 220);
    const y = 70 + Math.random() * 110;
    ctx.fillRect(x, y, 60 + Math.random() * 120, 2 + Math.random() * 3);
  }
  return canvas;
}
