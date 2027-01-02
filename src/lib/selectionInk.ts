// The cursor's answer to selected text. Material leaves the pointer and marks the
// characters; hovering them carries some of it as a flock; copying pours it all
// in; letting go lifts it off the page.

interface Char { range: Range; ch: string; x: number; y: number; w: number; h: number }
interface Mark { x: number; y: number; q: Char; n: number; band: number; u: number; v: number; near: number; phase: number; size: number; sx: number; sy: number; from: number }
interface Loose { x: number; y: number; vx: number; vy: number; wait: number; life: number; ch: string; u: number; at: number; size: number; phase: number }

export interface Ink {
  color: string;
  red: string;
  art: boolean;
  sprite: (letter: string, color: string) => HTMLCanvasElement;
}
type Point = { x: number; y: number } | null;

const MAX_CHARS = 140;

export function createSelectionInk(side: (el: Element | null) => { art: boolean; color: string; red: string }, sprite: Ink['sprite']) {
  let chars: Char[] = [];
  let marks: Mark[] = [];
  let loose: Loose[] = [];
  let ink = { art: false, color: '#14120f', red: '#c5343c' };
  let copyAt = -1;
  let time = 0;
  let measured = 0;
  let moved = true;
  let pointer: Point = null;

  /** Where copied material goes: the pointer, or on touch the end of the selection. */
  const home = () => {
    if (pointer) return pointer;
    const q = chars[chars.length - 1];
    return q ? { x: q.x + q.w, y: q.y + q.h / 2 } : { x: 0, y: 0 };
  };

  const collect = (selected: Range) => {
    const root = selected.commonAncestorContainer;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const found: Char[] = [];
    let node: Node | null = root.nodeType === Node.TEXT_NODE ? root : walker.nextNode();
    for (; node && found.length < MAX_CHARS; node = walker.nextNode()) {
      if (!selected.intersectsNode(node)) continue;
      // Select-all covers the whole page; only what is on screen gets measured.
      const box = node.parentElement?.getBoundingClientRect();
      if (!box || box.bottom < 0 || box.top > window.innerHeight) continue;
      const text = node.textContent ?? '';
      const start = node === selected.startContainer ? selected.startOffset : 0;
      const end = node === selected.endContainer ? selected.endOffset : text.length;
      for (let i = start; i < end && found.length < MAX_CHARS; i++) {
        if (!text[i].trim()) continue;
        const range = document.createRange();
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width) found.push({ range, ch: text[i], x: r.left, y: r.top, w: r.width, h: r.height });
      }
    }
    return found;
  };

  const spawn = (from: { x: number; y: number }) => {
    const fresh: Mark[] = [];
    chars.forEach((q, n) => {
      // Display type gets more material per letter than a line of body copy.
      const scale = Math.max(1, Math.min(3, q.h / 26));
      const per = ink.art
        ? Math.max(6, Math.min(Math.round(14 * scale), Math.floor(1600 / chars.length)))
        : Math.max(3, Math.min(Math.round(5 * scale), Math.floor(480 / chars.length)));
      for (let j = 0; j < per; j++) {
        fresh.push({
          x: from.x, y: from.y, q, n: n / chars.length, band: j / per, u: Math.random(), v: Math.random(),
          near: Math.random() ** 1.6, phase: Math.random() * 7, size: 0.8 + Math.random() * 1.4, sx: 0, sy: 0, from: -1,
        });
      }
    });
    return fresh;
  };

  /** Up and apart, never toward the pointer, so it cannot be mistaken for a copy. */
  const release = () => {
    const mid = chars.reduce((sum, q) => sum + q.x, 0) / (chars.length || 1);
    for (const p of marks) {
      if (copyAt >= 0 && p.from === copyAt) continue;
      loose.push({
        x: p.x, y: p.y, vx: (p.x - mid) * 0.35 + (Math.random() - 0.5) * 50, vy: -25 - Math.random() * 55,
        wait: (Math.abs(p.x - mid) / window.innerWidth) * 0.5 + Math.random() * 0.1,
        life: 1, ch: p.q.ch, u: p.u, at: p.v, size: p.size, phase: p.phase,
      });
    }
    marks = [];
    chars = [];
    copyAt = -1;
  };

  const select = () => {
    const selection = window.getSelection();
    const next = selection && selection.rangeCount && !selection.isCollapsed ? collect(selection.getRangeAt(0)) : [];
    if (!next.length) {
      if (chars.length) release();
      return;
    }
    const first = next[0].range;
    const last = next[next.length - 1].range;
    const same = (a: Range, b?: Range) => a.startContainer === b?.startContainer && a.startOffset === b.startOffset;
    if (next.length === chars.length && same(first, chars[0]?.range) && same(last, chars[chars.length - 1]?.range)) return;
    const owner = next[0].range.startContainer.parentElement;
    ink = side(owner);
    // A growing selection keeps what it already laid down.
    const kept = new Map<string, Mark[]>();
    const id = (q: Char) => `${Math.round(q.x)},${Math.round(q.y)}`;
    for (const p of marks) (kept.get(id(p.q)) ?? kept.set(id(p.q), []).get(id(p.q))!).push(p);
    chars = next;
    copyAt = -1;
    marks = spawn(home()).map((p) => {
      const old = kept.get(id(p.q))?.pop();
      return old ? { ...p, x: old.x, y: old.y } : p;
    });
  };

  const copy = () => {
    if (!chars.length) return;
    // A second copy pours again from the same words.
    if (!marks.length) marks = spawn({ x: home().x, y: home().y }).map((p) => ({ ...p, x: p.q.x + p.u * p.q.w, y: p.q.y + p.q.h }));
    else if (copyAt >= 0) return;
    copyAt = time;
  };

  const stale = () => (moved = true);

  /** Keeps the marks on their words through scrolling and moving layout. */
  const measure = () => {
    const shift = new Map<Char, [number, number]>();
    for (const q of chars) {
      const r = q.range.getBoundingClientRect();
      shift.set(q, [r.left - q.x, r.top - q.y]);
      q.x = r.left;
      q.y = r.top;
      q.w = r.width;
    }
    for (const p of marks) {
      const [dx, dy] = shift.get(p.q) ?? [0, 0];
      p.x += dx;
      p.y += dy;
    }
  };

  document.addEventListener('selectionchange', select);
  document.addEventListener('copy', copy);
  window.addEventListener('scroll', stale, { passive: true, capture: true });
  window.addEventListener('resize', stale);

  return {
    get busy() {
      return marks.length > 0 || loose.length > 0 || (copyAt >= 0 && chars.length > 0);
    },
    draw(c: CanvasRenderingContext2D, dt: number, now: number, at: Point) {
      time = now;
      pointer = at;
      if (chars.length && (moved || time - measured > 0.25)) {
        measure();
        measured = time;
      }
      moved = false;
      const { art, color, red } = ink;
      const put = (x: number, y: number, ch: string, hot: boolean, size: number, alpha: number) => {
        c.globalAlpha = alpha;
        if (art) {
          c.fillStyle = hot ? red : color;
          c.fillRect(x, y, size, size);
        } else c.drawImage(sprite(ch, hot ? red : color), x - size * 0.67, y - size * 0.67, size * 1.34, size * 1.34);
      };
      const to = home();
      const age = copyAt < 0 ? -1 : time - copyAt;
      const height = window.innerHeight;

      for (let i = marks.length - 1; i >= 0; i--) {
        const p = marks[i];
        const q = p.q;
        const delay = p.n * 0.9;
        if (age > delay) {
          // One thread through a single neck into the pointer, in reading order.
          if (p.from !== copyAt) [p.from, p.sx, p.sy] = [copyAt, p.x, p.y];
          const k = Math.min(1, (age - delay) / 0.5);
          const e = k * k * (3 - 2 * k);
          const j = 1 - e;
          const neck = to.y + (q.y < to.y ? -90 : 90);
          p.x = j * j * p.sx + 2 * j * e * to.x + e * e * to.x + Math.sin(k * Math.PI) * (p.v - 0.5) * 5;
          p.y = j * j * p.sy + 2 * j * e * neck + e * e * to.y;
          if (k >= 1) marks.splice(i, 1);
          else put(p.x, p.y, q.ch, true, art ? p.size * 1.4 : 11, 1);
          continue;
        }
        // Along the foot and the head of the letters, so the word stays readable.
        const under = p.band < 0.62;
        let gx = q.x + p.u * (q.w + 3) - 1.5 + Math.sin(time * 1.6 + p.phase) * 1.2;
        let gy = (under ? q.y + q.h * 0.83 + p.v * p.v * 10 : q.y + q.h * 0.12 - 6 + p.v * 5) + Math.sin(time * 2 + q.x * 0.05) * 1.2;
        let rate = 8 + (1 - p.near) * 16;
        // Hovering marked words lifts their material into a loose flock around the
        // pointer. It is held by the hover only: move off and it goes home.
        if (pointer) {
          const d = Math.hypot(pointer.x - gx, pointer.y - gy);
          if (d < 70) {
            const f = Math.min(1, (1 - d / 70) * 2);
            const a = p.phase * 0.9 + time * (1.1 + p.u * 1.5) * (p.v < 0.3 ? -1 : 1);
            const r = 10 + p.near * 30;
            gx += (pointer.x + Math.cos(a) * r + Math.sin(time * 3 + p.phase * 2) * 5 - gx) * f;
            gy += (pointer.y + Math.sin(a) * r * 0.75 + Math.cos(time * 2.3 + p.phase) * 5 - gy) * f;
            rate += f * 3;
          }
        }
        const ease = 1 - Math.exp(-rate * dt);
        p.x += (gx - p.x) * ease;
        p.y += (gy - p.y) * ease;
        if (p.y > -20 && p.y < height + 20) {
          const size = art ? p.size : 6.5 + p.size * 1.4;
          put(p.x, p.y, q.ch, under && p.v < 0.55, size, 0.45 + p.u * 0.55);
        }
      }

      // Drained words keep a faint red trace until the selection is let go.
      if (copyAt >= 0 && age > 0) {
        c.fillStyle = red;
        chars.forEach((q, n) => {
          const since = age - (n / chars.length) * 0.9;
          if (since <= 0) return;
          c.globalAlpha = Math.min(0.8, since * 0.4) * 0.6;
          for (let j = 0; j < 3; j++) c.fillRect(q.x + (j / 3) * q.w, q.y + q.h * 0.86 + j, 2, 2);
        });
      }

      loose = loose.filter((p) => p.life > 0);
      for (const p of loose) {
        if (p.wait > 0) p.wait -= dt;
        else {
          // Letters flutter off; dust curls like smoke.
          p.vx += Math.sin(p.y * 0.03 + time * 2.5 + p.phase) * (art ? 190 : 120) * dt;
          p.vy -= (art ? 45 : 25) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt * (0.55 + p.u * 0.5);
        }
        const flip = art ? 1 : Math.abs(Math.cos(time * 5 + p.phase)) * 0.7 + 0.3;
        const life = Math.max(0, p.life);
        put(p.x, p.y, p.ch, p.at < 0.2, (art ? p.size * (0.5 + life) : (6 + p.size * 2) * (0.4 + life * 0.6)) * flip, life * life);
      }
      c.globalAlpha = 1;
    },
    destroy() {
      document.removeEventListener('selectionchange', select);
      document.removeEventListener('copy', copy);
      window.removeEventListener('scroll', stale, { capture: true });
      window.removeEventListener('resize', stale);
    },
  };
}
