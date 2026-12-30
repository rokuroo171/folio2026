// Generated original marks: grain tiles.
// Nothing here is derived from the owner's render; it is all drawn
// by code, which the brief allows as its own material.

export function makeGrainTile(dark: boolean, size = 160): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const a = 0.02 + Math.random() * 0.05;
    ctx.fillStyle = dark ? `rgba(14, 14, 13, ${a})` : `rgba(241, 238, 231, ${a})`;
    ctx.fillRect(x, y, Math.random() < 0.85 ? 1 : 2, Math.random() < 0.85 ? 1 : 2);
  }
  return canvas.toDataURL('image/png');
}

export function paintBodyGrain() {
  document.body.style.backgroundImage = `url(${makeGrainTile(false)})`;
  const paperTile = makeGrainTile(true);
  document.documentElement.style.setProperty('--grain', `url(${paperTile})`);
}
