// The cursor: loose material that takes the shape of whatever is pointed at.
// Letters on the developer side, charcoal dust in the art studio. Selected text is
// handled by selectionInk.ts, which shares this canvas.
import { createSelectionInk } from './selectionInk';

interface Bit { x: number; y: number; ix: number; iy: number; angle: number; near: number; at: number; size: number }
interface Box { x: number; y: number; w: number; h: number }

const LETTERS = 84;
const DUST = 220;
const TRAIL = 0.22; // seconds of pointer path the wake is strung along
const INK = '#14120f';
const BONE = '#f1eee7';
const RED = '#c5343c';
const TARGETS = 'a[href], button:not(:disabled), label, summary, [role="button"], input[type="range"]';
const NATIVE = 'dialog[open], input:not([type="range"]):not([type="button"]), textarea, select, .cut';

/** True when the first painted background behind an element is dark. */
function onDark(el: Element | null) {
  for (let node = el; node; node = node.parentElement) {
    const [r, g, b, a = 1] = (getComputedStyle(node).backgroundColor.match(/[\d.]+/g) ?? []).map(Number);
    if (r !== undefined && a > 0.5) return r * 0.3 + g * 0.6 + b * 0.1 < 128;
  }
  return false;
}

export function startSwarm(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d');
  if (!c) return () => {};
  const root = document.documentElement;
  const bits: Bit[] = Array.from({ length: DUST }, (_, i) => ({
    x: -100, y: -100, ix: 0, iy: 0,
    angle: Math.random() * Math.PI * 2,
    near: Math.random() ** 1.6,
    at: (i * 0.6180339887) % 1,
    size: 0.8 + Math.random() * 1.4,
  }));
  const sprites = new Map<string, HTMLCanvasElement>();
  const mouse = { x: -100, y: -100, px: -100, py: -100, down: false };
  let dpr = 1;
  let frame = 0;
  let last = 0;
  let time = 0;
  let inside = false;
  let under: Element | null = null;
  let target: Element | null = null;
  let letters = 'rakka.';
  let dark = false;
  let art = false;
  let arrived = 0;
  let stale = false;
  // Where the pointer has been, so the wake follows the real path.
  const path: { x: number; y: number; t: number }[] = [];

  /** Everything gathers on the pointer again: first move, tab return, long stall. */
  const gather = () => {
    path.length = 0;
    mouse.down = false;
    for (const b of bits) {
      b.x = mouse.x + Math.cos(b.angle) * 4;
      b.y = mouse.y + Math.sin(b.angle) * 4;
      b.ix = b.iy = 0;
    }
  };

  const past = (t: number) => {
    for (let i = path.length - 1; i >= 0; i--) if (path[i].t <= t) return path[i];
    return path[0];
  };

  const fit = () => {
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
  };

  const sprite = (letter: string, color: string) => {
    const key = letter + color;
    let s = sprites.get(key);
    if (!s) {
      s = document.createElement('canvas');
      s.width = s.height = 24;
      const g = s.getContext('2d') as CanvasRenderingContext2D;
      g.font = '600 18px "JetBrains Mono Variable", "JetBrains Mono", monospace';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = color;
      g.fillText(letter, 12, 13);
      sprites.set(key, s);
    }
    return s;
  };

  const inStudio = (el: Element | null) => window.location.pathname === '/gallery' || Boolean(el?.closest('.studio, .lost'));
  const marked = createSelectionInk((el) => {
    const night = onDark(el);
    return { art: inStudio(el), color: night ? BONE : INK, red: RED };
  }, sprite);
  root.classList.add('has-ink');
  let wiped = false;

  /** Reads what is under the pointer: which side, what surface, what to wrap. */
  const look = () => {
    under = document.elementFromPoint(mouse.x, mouse.y);
    const next = under?.closest(TARGETS) ?? null;
    art = inStudio(under);
    // A project row floods with ink under the pointer, so it counts as dark.
    dark = Boolean(under?.closest('.work-item__link')) || onDark(under);
    if (next === target) return;
    target = next;
    arrived = time;
    const words = (next?.querySelector('.work-item__name') ?? next)?.textContent?.replace(/\s+/g, '') ?? '';
    letters = words.slice(0, 40) || 'rakka.';
  };

  /** What the material should wrap, if anything. */
  const shape = (): { box: Box; print: Box | null } | null => {
    // The hanging project print takes the material as its frame.
    const card = target?.closest('.work-item__link') ? document.querySelector('.work-preview[data-visible="true"] .work-preview__card') : null;
    const el = card ?? target?.querySelector('.work-item__name') ?? target;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    if (!r.width || r.width > window.innerWidth * 0.7 || r.height > window.innerHeight * 0.5) return null;
    const pad = card ? 9 : 7;
    const box = { x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
    return { box, print: card ? { x: r.left, y: r.top, w: r.width, h: r.height } : null };
  };

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const gap = (now - last) / 1000;
    last = now;
    if (gap > 0.2) gather();
    const dt = Math.min(1 / 30, Math.max(0, gap));
    time += dt;
    if (stale && inside) look();
    stale = false;
    // Hands off where a real cursor is better: text fields, dialogs, the cutscene.
    const cut = Boolean(document.querySelector('.cut'));
    const off = !inside || Boolean(under?.closest(NATIVE)) || cut;
    root.classList.toggle('has-swarm', !off);
    const ink = marked.busy && !cut;
    // The whole sheet is wiped every frame, so nothing can be left behind.
    if (!wiped || !off || ink) c.clearRect(0, 0, canvas.width, canvas.height);
    wiped = off && !ink;
    c.save();
    c.scale(dpr, dpr);
    if (!cut) marked.draw(c, dt, time, off ? null : mouse);
    c.restore();
    if (off) return;
    if (target && !target.isConnected) look();
    path.push({ x: mouse.x, y: mouse.y, t: time });
    while (path.length > 1 && path[1].t < time - TRAIL) path.shift();

    const drawing = Boolean(under?.closest('.easel__canvas--armed'));
    const found = drawing ? null : shape();
    // Wrapped round a control, the material sits on the page, not on the control's fill.
    const color = (found && !target?.closest('.work-item__link') ? onDark(target?.parentElement ?? null) : dark) ? BONE : INK;
    // While text is marked, most of the material is out on the words.
    const count = marked.busy && !found && !drawing ? (art ? 80 : 26) : art ? DUST : LETTERS;
    const size = Number(document.querySelector<HTMLInputElement>('.desk__size input')?.value ?? 1);
    // Only as many letters as fit side by side, so the word can be read round the edge.
    const fitting = found && !art ? Math.min(count, Math.floor((found.box.w + found.box.h) / 4.2)) : count;
    // A print hangs half over the flooded row: each letter takes the ink that shows.
    const row = found?.print ? target?.closest('.work-item__link')?.getBoundingClientRect() : undefined;

    c.save();
    c.scale(dpr, dpr);
    c.lineCap = 'round';
    c.strokeStyle = color;
    const settle = Math.exp(-7 * dt);
    for (let i = 0; i < count; i++) {
      const b = bits[i];
      let gx: number;
      let gy: number;
      const wraps = found !== null && i < fitting;
      if (found && wraps) {
        const { x, y, w, h } = found.box;
        const u = ((art ? b.at : i / fitting) + time * (art ? 0.03 : 0.022)) % 1;
        if (art) {
          // Three loose loops, the way a form is blocked in before it is drawn.
          const a = u * Math.PI * 6;
          const lap = Math.floor(u * 3);
          const wob = Math.sin(a * 2.3 + lap * 2 + time * 1.4) * 4 + (b.near - 0.5) * 6;
          const squash = (v: number) => Math.sign(v) * Math.abs(v) ** 0.55;
          gx = x + w / 2 + squash(Math.cos(a)) * (w / 2 + lap * 3 + wob);
          gy = y + h / 2 + squash(Math.sin(a)) * (h / 2 + lap * 2 + wob) + Math.cos(a + lap) * 3;
        } else {
          let d = u * 2 * (w + h);
          const wave = Math.sin(u * 36 - time * 5) * 1.4;
          if (d < w) [gx, gy] = [x + d, y + wave];
          else if ((d -= w) < h) [gx, gy] = [x + w + wave, y + d];
          else if ((d -= h) < w) [gx, gy] = [x + w - d, y + h + wave];
          else [gx, gy] = [x + wave, y + h - (d - w)];
        }
      } else if (drawing) {
        // Over the drawing sheet it shows the size of the stick.
        const R = 6 + size * 9 + (b.near - 0.5) * 3;
        const a = b.angle + time * 0.8;
        gx = mouse.x + Math.cos(a) * R;
        gy = mouse.y + Math.sin(a) * R;
      } else {
        // Strung along the recent path: tight at the pointer, loose at the tail.
        const age = b.near * TRAIL;
        const from = past(time - age);
        const R = (3 + b.near * (art ? 7 : 10)) * (mouse.down ? 0.35 : 1);
        const a = b.angle + time * (1.7 - b.near);
        gx = from.x + Math.cos(a) * R + Math.sin(from.y * 0.04 + time * 2 + b.angle) * b.near * 5;
        gy = from.y + Math.sin(a) * R + Math.cos(from.x * 0.04 - time * 2 + b.angle) * b.near * 5;
      }
      // Eased toward the goal, never sprung at it: it cannot overshoot or blow up.
      const rate = found ? 9 + (1 - b.near) * 9 : 16 + (1 - b.near) * 18;
      const ease = 1 - Math.exp(-rate * dt);
      const ox = b.x;
      const oy = b.y;
      b.x += (gx - b.x) * ease + b.ix * dt;
      b.y += (gy - b.y) * ease + b.iy * dt;
      b.ix *= settle;
      b.iy *= settle;
      const mx = b.x - ox;
      const my = b.y - oy;
      const flying = dt ? Math.hypot(mx, my) / (dt * 60) : 0;

      // While something is wrapped, the spares stay out of the way of its label.
      if (found && !wraps) continue;

      // A bright crest runs round the shape just after it forms.
      const crest = wraps && Math.abs((art ? b.at : i / fitting) - (time - arrived) * 1.5) < 0.05;
      const shade = row ? (b.y > row.top && b.y < row.bottom ? BONE : INK) : color;
      // The tail thins out, so the eye stays on the point.
      const alpha = found ? Math.min(1, 0.5 + (1 - b.near) * 0.5) : 0.8 - b.near * 0.62;
      const shrink = found ? 1 : 1 - b.near * 0.45;
      if (art) {
        const grain = b.size * shrink;
        c.globalAlpha = alpha;
        c.fillStyle = crest ? RED : shade;
        if (flying > 2.5) {
          const reach = Math.min(1.6, 9 / Math.max(1, Math.hypot(mx, my)));
          c.strokeStyle = c.fillStyle;
          c.lineWidth = grain * 0.7;
          c.beginPath();
          c.moveTo(b.x, b.y);
          c.lineTo(b.x - mx * reach, b.y - my * reach);
          c.stroke();
        } else c.fillRect(b.x, b.y, grain, grain);
      } else {
        // Letters tumble while they travel and settle into the word.
        const index = flying > 4 ? Math.floor(time * 18 + i) : i;
        const s = (wraps ? 11 : 7.5 + (1 - b.near) * 2) * (crest ? 1.3 : 1) * shrink;
        c.globalAlpha = wraps ? 0.95 : alpha;
        c.drawImage(sprite(letters[index % letters.length], crest || i % 29 === 0 ? RED : shade), b.x - s * 0.67, b.y - s * 0.67, s * 1.34, s * 1.34);
      }
    }
    // Nothing is ever painted over the project print.
    if (found?.print) c.clearRect(found.print.x, found.print.y, found.print.w, found.print.h);
    c.globalAlpha = 1;
    c.fillStyle = RED;
    c.beginPath();
    c.arc(mouse.x, mouse.y, mouse.down ? 4 : 2.6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  };

  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    if (!inside) gather();
    inside = true;
    // Read once a frame, not once per event: a fast mouse sends hundreds.
    stale = true;
  };
  const press = (event: PointerEvent) => {
    move(event);
    look();
    mouse.down = true;
    if (under?.closest('.easel__canvas')) return;
    // A press scatters it; it finds its way back.
    for (const b of bits) {
      const a = Math.random() * Math.PI * 2;
      const force = 90 + Math.random() * 260;
      b.ix = Math.cos(a) * force;
      b.iy = Math.sin(a) * force;
    }
  };
  const lift = () => (mouse.down = false);
  const leave = () => (inside = false);
  // The page moves under a still pointer.
  const scrolled = () => (stale = true);
  // Coming back to the tab starts clean; the next move brings it back.
  const away = () => {
    inside = false;
    mouse.down = false;
  };

  fit();
  frame = requestAnimationFrame(tick);
  window.addEventListener('resize', fit);
  window.addEventListener('pointermove', move, { passive: true });
  window.addEventListener('pointerdown', press, { passive: true });
  window.addEventListener('pointerup', lift);
  window.addEventListener('blur', away);
  document.addEventListener('visibilitychange', away);
  window.addEventListener('scroll', scrolled, { passive: true });
  root.addEventListener('pointerleave', leave);
  return () => {
    cancelAnimationFrame(frame);
    marked.destroy();
    root.classList.remove('has-swarm', 'has-ink');
    window.removeEventListener('resize', fit);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerdown', press);
    window.removeEventListener('pointerup', lift);
    window.removeEventListener('blur', away);
    document.removeEventListener('visibilitychange', away);
    window.removeEventListener('scroll', scrolled);
    root.removeEventListener('pointerleave', leave);
  };
}
