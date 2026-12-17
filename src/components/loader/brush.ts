// A broad, dry brush mark used for the one sweep that hands the loader to the
// hero. Generated, not traced from the owner's art.

export function brushStroke(): string {
  const w = 1600;
  const h = 620;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const rand = (() => {
    let s = 9173;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  })();

  // body of the stroke
  for (let i = 0; i < 46; i++) {
    const y = h * 0.5 + (rand() - 0.5) * h * 0.42;
    const thick = 18 + rand() * 150;
    const a = 0.02 + rand() * 0.05;
    const tone = 22 + Math.floor(rand() * 18);
    ctx.strokeStyle = `rgba(${tone},${tone - 1},${tone - 3},${a.toFixed(3)})`;
    ctx.lineWidth = thick;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, y + (rand() - 0.5) * 40);
    ctx.bezierCurveTo(w * 0.3, y + (rand() - 0.5) * 90, w * 0.66, y + (rand() - 0.5) * 90, w + 40, y + (rand() - 0.5) * 40);
    ctx.stroke();
  }

  // dry bristle streaks
  for (let i = 0; i < 420; i++) {
    const y = h * 0.5 + (rand() - 0.5) * h * 0.52;
    const x = rand() * w;
    const len = 60 + rand() * 520;
    const bone = rand() > 0.82;
    ctx.strokeStyle = bone
      ? `rgba(241,238,231,${(0.012 + rand() * 0.03).toFixed(3)})`
      : `rgba(30,29,26,${(0.02 + rand() * 0.06).toFixed(3)})`;
    ctx.lineWidth = 0.6 + rand() * 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 10);
    ctx.stroke();
  }

  // fade the ends so the band never shows a hard edge
  ctx.globalCompositeOperation = 'destination-in';
  const fade = ctx.createLinearGradient(0, 0, w, 0);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(0.12, 'rgba(0,0,0,0.9)');
  fade.addColorStop(0.86, 'rgba(0,0,0,0.9)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, w, h);
  const edge = ctx.createLinearGradient(0, 0, 0, h);
  edge.addColorStop(0, 'rgba(0,0,0,0)');
  edge.addColorStop(0.25, 'rgba(0,0,0,1)');
  edge.addColorStop(0.75, 'rgba(0,0,0,1)');
  edge.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';

  return canvas.toDataURL('image/png');
}
