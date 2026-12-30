// The drawing a wrong address makes: the charcoal hand is redrawn from its own
// linework, the ASCII hand is set in the letters of the address, and they stop
// short of each other, because nothing is there.
import { ASCII_BOX, ASCII_SRC, ASCII_TIP, HAND_BOX, HAND_TIP, loadHandPaths } from '../components/closing/art';
import { seeded, type Pt } from './charcoal';

export interface Sources { shapes: string[]; lines: Pt[][]; cells: [number, number, number][] }

let pending: Promise<Sources> | null = null;

/** Both artworks as points: the drawn lines, and where each glyph sits. */
export function loadSources() {
  pending ??= Promise.all([loadHandPaths(), fetch(ASCII_SRC).then((r) => r.text())]).then(([paths, text]) => {
    const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    host.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    document.body.appendChild(host);
    const lines = paths.flatMap((d) =>
      (d.match(/M[^M]+/g) ?? []).map((part) => {
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        el.setAttribute('d', part);
        host.appendChild(el);
        const length = el.getTotalLength();
        const count = Math.max(4, Math.ceil(length / 4));
        return Array.from({ length: count + 1 }, (_, i): Pt => {
          const p = el.getPointAtLength((length * i) / count);
          return [p.x, p.y];
        });
      }),
    );
    host.remove();
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const cells = Array.from(doc.querySelectorAll('g path'), (el): [number, number, number] => {
      const start = /M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(el.getAttribute('d') ?? '');
      return [Number(start?.[1] ?? 0), Number(start?.[2] ?? 0), Number(el.getAttribute('fill-opacity') ?? 1)];
    });
    // Left to right, so the letters arrive from the edge toward the fingertip.
    cells.sort((a, b) => b[0] - a[0]);
    return { shapes: paths, lines, cells };
  });
  return pending;
}

const hash = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 2147483647, 7);

export interface Plate {
  /** One frame. `age` is milliseconds since the drawing began. */
  frame: (c: CanvasRenderingContext2D, age: number, pointer: Pt | null, still: boolean) => void;
  /** Throws both hands apart from a point; they find their way back. */
  burst: (at: Pt) => void;
  meet: Pt;
}

interface Bit { hx: number; hy: number; x: number; y: number; vx: number; vy: number; letter: number; alpha: number; wait: number }
interface Crumb { x: number; y: number; vx: number; vy: number; size: number; life: number }

const BOIL = 3;
const BOIL_FPS = 8;
const DRAW_MS = 2400;
const REACH_EVERY = 5200;

export function makePlate(sources: Sources, path: string, w: number, h: number, dpr: number): Plate {
  const random = seeded(hash(path));
  const tall = w < h;
  const meet: Pt = [w / 2, h * (tall ? 0.34 : 0.4)];
  const width = tall ? w * 0.9 : (w / 2) * 1.08;
  const gap = Math.max(36, w * 0.07);
  const tilt = (random() - 0.5) * 0.14;
  const drop = (random() - 0.5) * h * 0.06;
  const layer = () => {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const c = canvas.getContext('2d') as CanvasRenderingContext2D;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { canvas, c };
  };

  // Where each fingertip is pinned; the arm runs off the edge.
  const matrix = (box: { w: number; h: number }, tip: { x: number; y: number }, side: -1 | 1) =>
    new DOMMatrix()
      .translate(meet[0] + (side * gap) / 2, meet[1] - (side < 0 ? drop : -drop) / 2)
      .rotate((tilt * 180) / Math.PI)
      .scale(width / box.w)
      .translate(-tip.x * box.w, -tip.y * box.h);
  const charcoal = matrix(HAND_BOX, HAND_TIP, -1);
  const ascii = matrix(ASCII_BOX, ASCII_TIP, 1);
  const at = (m: DOMMatrix, [x, y]: Pt): Pt => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];

  // The charcoal hand is drawn three times, never quite the same: it boils.
  const lines = sources.lines.map((line) => line.map((p) => at(charcoal, p)));
  const boil = Array.from({ length: BOIL }, () => {
    const l = layer();
    const nudge = () => (random() - 0.5) * 2.2;
    l.c.save();
    l.c.transform(charcoal.a, charcoal.b, charcoal.c, charcoal.d, charcoal.e + nudge(), charcoal.f + nudge());
    l.c.fillStyle = '#f1eee7';
    for (const d of sources.shapes) l.c.fill(new Path2D(d));
    l.c.restore();
    l.c.strokeStyle = 'rgba(241,238,231,0.22)';
    l.c.lineWidth = 0.8;
    const offX = (random() - 0.5) * 14;
    const offY = (random() - 0.5) * 14;
    for (const line of lines) {
      l.c.beginPath();
      line.forEach(([x, y], i) => (i ? l.c.lineTo(x + offX + nudge(), y + offY + nudge()) : l.c.moveTo(x + offX, y + offY)));
      l.c.stroke();
    }
    l.c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < (w * h) / 110; i++) {
      l.c.globalAlpha = 0.3 + random() * 0.6;
      l.c.fillRect(random() * w, random() * h, 1, 1);
    }
    return l.canvas;
  });
  const points = lines.flat().sort((a, b) => a[0] - b[0]);
  const mask = layer();
  const shown = layer();
  let drawn = 0;

  // The ASCII hand is made of the address, one loose letter at a time.
  const letters = path.replace(/\s+/g, '') || '/';
  const size = Math.max(5, (6.8 * width) / ASCII_BOX.w);
  const sprites = [...letters].map((letter) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.ceil(size * 1.6 * dpr);
    const c = canvas.getContext('2d') as CanvasRenderingContext2D;
    c.scale(dpr, dpr);
    c.font = `600 ${size}px "JetBrains Mono Variable", "JetBrains Mono", monospace`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#f1eee7';
    c.fillText(letter, size * 0.8, size * 0.8);
    return canvas;
  });
  const shift = Math.floor(random() * letters.length);
  const bits: Bit[] = sources.cells.map(([x, y, alpha], i) => {
    const [hx, hy] = at(ascii, [x, y]);
    return { hx, hy, x: hx + w * (0.1 + random() * 0.5), y: hy + (random() - 0.5) * h * 0.7, vx: 0, vy: 0, letter: (i + shift) % letters.length, alpha: Math.min(1, alpha * 0.9 + 0.08), wait: (i / sources.cells.length) * DRAW_MS * 0.7 };
  });

  const crumbs: Crumb[] = [];
  const shed = (x: number, y: number, push = 0) => {
    if (crumbs.length < 420) crumbs.push({ x, y, vx: (random() - 0.5) * (0.4 + push), vy: (random() - 0.7) * push, size: 0.6 + random() * random() * 2.6, life: 1 });
  };
  const dust = Array.from({ length: 220 }, () => [random() * w, random() * h, random() * random() * 2.4 + 0.4, random()]);

  let lean = 0;
  let last = 0;

  const burst = ([px, py]: Pt) => {
    const kick = (x: number, y: number) => {
      const d = Math.hypot(x - px, y - py) || 1;
      const force = 26 * Math.exp(-d / (w * 0.22)) + 3;
      return [((x - px) / d) * force + (random() - 0.5) * 6, ((y - py) / d) * force + (random() - 0.5) * 6];
    };
    for (const b of bits) [b.vx, b.vy] = kick(b.x, b.y);
    for (const [x, y] of points) if (random() < 0.3) shed(x, y, 7);
  };

  const frame: Plate['frame'] = (c, age, pointer, still) => {
    const step = still ? 1 : Math.min(3, Math.max(0, (age - last) / 16.7));
    last = age;
    const progress = still ? 1 : Math.min(1, age / DRAW_MS);
    const time = still ? 0 : age / 1000;

    // Left alone they keep trying every few seconds; near the ember, harder.
    const beat = (age % REACH_EVERY) / REACH_EVERY;
    const trying = !still && age > DRAW_MS && beat > 0.62 ? Math.sin(((beat - 0.62) / 0.38) * Math.PI) ** 3 : 0;
    const near = pointer ? Math.max(0, 1 - Math.hypot(pointer[0] - meet[0], pointer[1] - meet[1]) / (w * 0.4)) : 0;
    lean += (Math.max(trying, near) - lean) * Math.min(1, 0.09 * step);
    const reach = (gap / 2 - 6) * lean;
    const tremble = lean > 0.8 ? Math.sin(age / 31) * (lean - 0.8) * 7 : 0;
    const sway = Math.sin(time * 1.1) * 4;

    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = 1;
    c.fillStyle = '#0e0e0d';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#f1eee7';
    for (const [x, y, s, a] of dust) {
      c.globalAlpha = 0.08 + a * 0.22;
      c.fillRect((x + Math.sin(time * 0.4 + a * 9) * 12), (y + time * (4 + a * 9)) % h, s, s);
    }
    c.globalAlpha = 1;

    const art = boil[still ? 0 : Math.floor(time * BOIL_FPS) % BOIL];
    const dx = reach + tremble;
    if (progress < 1) {
      const upto = Math.floor(points.length * progress);
      mask.c.fillStyle = '#fff';
      for (; drawn < upto; drawn++) {
        mask.c.beginPath();
        mask.c.arc(points[drawn][0], points[drawn][1], (17 * width) / HAND_BOX.w, 0, Math.PI * 2);
        mask.c.fill();
      }
      // The stick itself sheds as it goes.
      const tip = points[Math.max(0, upto - 1)];
      if (tip) for (let i = 0; i < 4; i++) shed(tip[0], tip[1], 1.6);
      shown.c.setTransform(1, 0, 0, 1, 0, 0);
      shown.c.globalCompositeOperation = 'source-over';
      shown.c.clearRect(0, 0, shown.canvas.width, shown.canvas.height);
      shown.c.drawImage(mask.canvas, 0, 0);
      shown.c.globalCompositeOperation = 'source-in';
      shown.c.drawImage(art, 0, 0);
      c.drawImage(shown.canvas, dx, sway * 0.6, w, h);
    } else {
      c.drawImage(art, dx, sway * 0.6, w, h);
    }

    if (!still) {
      if (progress === 1 && random() < 0.6) {
        const p = points[Math.floor(random() * points.length)];
        shed(p[0] + dx, p[1]);
      }
      if (pointer)
        for (let i = 0; i < 3; i++) {
          const p = points[Math.floor(random() * points.length)];
          if (Math.hypot(p[0] - pointer[0], p[1] - pointer[1]) < 90) shed(p[0] + dx, p[1], 2.5);
        }
    }
    c.fillStyle = '#f1eee7';
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const k = crumbs[i];
      k.vy += 0.05 * step;
      k.x += k.vx * step;
      k.y += k.vy * step;
      k.life -= 0.009 * step;
      if (k.life <= 0 || k.y > h) crumbs.splice(i, 1);
      else {
        c.globalAlpha = k.life * 0.8;
        c.fillRect(k.x, k.y, k.size, k.size);
      }
    }

    // Letters spring home, part around the pointer, and ripple toward the tip.
    const half = size * 0.8;
    const damp = Math.pow(0.82, step);
    for (const b of bits) {
      if (still) {
        b.x = b.hx;
        b.y = b.hy;
      } else if (age < b.wait) continue;
      else {
        const wave = Math.sin(b.hx * 0.028 + time * 3.2) * 2.4;
        b.vx += (b.hx - reach + tremble - b.x) * 0.022 * step;
        b.vy += (b.hy - sway * 0.6 + wave - b.y) * 0.022 * step;
        if (pointer) {
          const ox = b.x - pointer[0];
          const oy = b.y - pointer[1];
          const d2 = ox * ox + oy * oy;
          if (d2 < 4900 && d2 > 1) {
            const force = ((4900 - d2) / 4900) * 3.2 * step;
            const d = Math.sqrt(d2);
            b.vx += (ox / d) * force;
            b.vy += (oy / d) * force;
          }
        }
        b.vx *= damp;
        b.vy *= damp;
        b.x += b.vx * step;
        b.y += b.vy * step;
      }
      // A light runs along the arm toward the fingertip.
      const glint = still ? 0 : Math.max(0, Math.sin(b.hx * 0.012 + time * 2.4)) ** 8;
      c.globalAlpha = Math.min(1, b.alpha * 0.75 + glint * 0.6);
      c.drawImage(sprites[b.letter], b.x - half, b.y - half, half * 2, half * 2);
    }
    c.globalAlpha = 1;

    // Sparks try to cross the gap and never make it.
    if (lean > 0.45 && !still) {
      c.strokeStyle = '#c5343c';
      c.lineWidth = 1.2;
      for (const side of [-1, 1]) {
        let x = meet[0] + side * (gap / 2 - reach);
        let y = meet[1] - (side < 0 ? drop : -drop) / 2;
        c.globalAlpha = lean;
        c.beginPath();
        c.moveTo(x, y);
        for (let i = 0; i < 4; i++) {
          x += (meet[0] - x) * 0.34;
          y += (meet[1] - y) * 0.34 + (random() - 0.5) * 12 * lean;
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    const glow = 3.5 + lean * 3.5 + Math.sin(age / 420) * 0.8;
    const halo = c.createRadialGradient(meet[0], meet[1], 0, meet[0], meet[1], glow * 7);
    halo.addColorStop(0, `rgba(196,52,60,${0.35 + lean * 0.4})`);
    halo.addColorStop(1, 'rgba(196,52,60,0)');
    c.fillStyle = halo;
    c.fillRect(meet[0] - glow * 7, meet[1] - glow * 7, glow * 14, glow * 14);
    c.fillStyle = '#c5343c';
    c.beginPath();
    c.arc(meet[0], meet[1], glow, 0, Math.PI * 2);
    c.fill();
  };

  return { frame, burst, meet };
}
