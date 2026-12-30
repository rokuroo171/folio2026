// Loads the owner's two artworks once, rigs them, and paints one posed frame
// of both onto a 2D canvas.
import { ASCII_BOX, ASCII_SRC, ASCII_TIP, HAND_BOX, HAND_TIP, loadHandPaths } from '../art';
import { asciiAngles, cameraAt, charcoalAngles, reachAt, TOUCH_AT } from './performance';
import { ASCII_RIG, CHARCOAL_RIG, clamp, ease, skin, solve, weigh, type Angles, type Rig, type Weights } from './rig';

/** Where a hand rests on the closing stage at the moment of the click. */
export interface HandPose { x: number; y: number; rotation: number; width: number }
export interface TouchRest { meet: { x: number; y: number }; charcoal: HandPose; ascii: HandPose }

interface Point { x: number; y: number; w: Weights }
interface Glyph { path: Path2D; alpha: number; cx: number; cy: number; ox: number; oy: number; w: Weights; added: boolean }
export interface HandArt { strokes: Point[][][]; extensions: (Point & { nx: number; ny: number; half: number })[][]; glyphs: Glyph[] }

const SVG = 'http://www.w3.org/2000/svg';
const SAMPLE_STEP = 1.6;
// Character grid of the ASCII artwork, used to continue its forearm.
const CELL = { x: 5.75, y: 6.18, lastColumn: 684, firstRow: 8.7 };
const FOREARM_SLOPE = 0.335;

const point = (rig: Rig, x: number, y: number): Point => ({ x, y, w: weigh(rig, x, y) });

function sampleStrokes(paths: string[], host: SVGSVGElement) {
  return paths.map((d) =>
    (d.match(/M[^M]+/g) ?? []).map((sub) => {
      const el = document.createElementNS(SVG, 'path');
      el.setAttribute('d', sub);
      host.appendChild(el);
      const length = el.getTotalLength();
      const count = Math.max(8, Math.ceil(length / SAMPLE_STEP));
      return Array.from({ length: count }, (_, i) => {
        const p = el.getPointAtLength((length * i) / count);
        return point(CHARCOAL_RIG, p.x, p.y);
      });
    }),
  );
}

// Forearm lines continued past the drawing's edge, so the arm can travel
// without showing where the stroke ends.
function extension(line: [number, number][], half: number) {
  const points: [number, number][] = [];
  for (let i = 0; i < line.length - 1; i++) {
    const p0 = line[Math.max(0, i - 1)];
    const p1 = line[i];
    const p2 = line[i + 1];
    const p3 = line[Math.min(line.length - 1, i + 2)];
    for (let j = 0; j < 14; j++) {
      const u = j / 14;
      const at = (c: 0 | 1) => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * u + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * u * u + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * u * u * u);
      points.push([at(0), at(1)]);
    }
  }
  return points.map(([x, y], i) => {
    const next = points[Math.min(points.length - 1, i + 1)];
    const prev = points[Math.max(0, i - 1)];
    const length = Math.hypot(next[0] - prev[0], next[1] - prev[1]) || 1;
    return { ...point(CHARCOAL_RIG, x, y), nx: -(next[1] - prev[1]) / length, ny: (next[0] - prev[0]) / length, half: half * clamp(0.12 + i / 16) };
  });
}

function readGlyphs(svgText: string, host: SVGSVGElement): Glyph[] {
  const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
  const list = Array.from(doc.querySelectorAll('g path'), (source) => {
    const d = source.getAttribute('d') ?? '';
    const el = document.createElementNS(SVG, 'path');
    el.setAttribute('d', d);
    host.appendChild(el);
    const box = el.getBBox();
    el.remove();
    return { path: new Path2D(d), alpha: Number(source.getAttribute('fill-opacity') ?? 1), cx: box.x + box.width / 2, cy: box.y + box.height / 2, ox: 0, oy: 0, added: false };
  });

  // Continue the forearm on the same grid with glyphs sampled from the artwork.
  const top = (x: number) => 8 - FOREARM_SLOPE * (x - ASCII_BOX.w);
  const bottom = (x: number) => 226 - FOREARM_SLOPE * (x - ASCII_BOX.w);
  const pool = list.filter((g) => g.cx > 560 && g.cx < 682);
  const extra: typeof list = [];
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let x = CELL.lastColumn + CELL.x; x < 1360; x += CELL.x) {
    for (let row = -90; row < 40; row++) {
      const y = CELL.firstRow + CELL.y * row;
      const v = (y - top(x)) / (bottom(x) - top(x));
      if (v < 0 || v > 1) continue;
      const sx = 575 + random() * 95;
      const sy = top(sx) + v * (bottom(sx) - top(sx));
      const source = pool.find((g) => (g.cx - sx) ** 2 + (g.cy - sy) ** 2 < 30);
      if (source) extra.push({ ...source, cx: x, cy: y, ox: x - source.cx, oy: y - source.cy, added: true });
    }
  }

  return list.concat(extra).map((g) => ({ ...g, w: weigh(ASCII_RIG, g.cx, g.cy) }));
}

let art: Promise<HandArt> | null = null;

export function loadHandArt(): Promise<HandArt> {
  art ??= Promise.all([loadHandPaths(), fetch(ASCII_SRC).then((res) => {
    if (!res.ok) throw new Error(`ascii hand: ${res.status}`);
    return res.text();
  })]).then(([paths, asciiText]) => {
    if (!paths.length) throw new Error('charcoal hand has no paths');
    const host = document.createElementNS(SVG, 'svg');
    host.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.appendChild(host);
    try {
      return {
        strokes: sampleStrokes(paths, host),
        extensions: [
          extension([[62, 98], [42, 105], [8, 107], [-70, 122], [-200, 190], [-380, 292], [-640, 440]], 3.6),
          extension([[52, 301], [26, 316], [2, 328], [-60, 362], [-200, 448], [-420, 590], [-700, 780]], 3.9),
        ],
        glyphs: readGlyphs(asciiText, host),
      };
    } finally {
      host.remove();
    }
  });
  // A failed fetch must not poison the next click.
  art.catch(() => { art = null; });
  return art;
}

// Maps artwork units to the screen exactly as the closing stage CSS does, then
// carries the hand back and on to the ember.
function place(rig: Rig, degrees: Angles, pose: HandPose, box: { w: number; h: number }, tip: { x: number; y: number }, meet: TouchRest['meet'], t: number) {
  const solved = solve(rig, degrees);
  const scale = pose.width / box.w;
  const height = box.h * scale;
  const turn = (pose.rotation * Math.PI) / 180;
  const cos = Math.cos(turn);
  const sin = Math.sin(turn);
  const toStage = (u: number, v: number): [number, number] => {
    const qx = u * scale - tip.x * pose.width - pose.width / 2;
    const qy = v * scale - tip.y * height - height / 2;
    return [meet.x + pose.x + cos * qx - sin * qy + pose.width / 2, meet.y + pose.y + sin * qx + cos * qy + height / 2];
  };
  const [tipX, tipY] = skin(solved, [[rig.names.indexOf('index2'), 1]], rig.tip[0], rig.tip[1]);
  const [atX, atY] = toStage(tipX, tipY);
  const k = reachAt(t);
  const dx = k * (meet.x - atX);
  const dy = k * (meet.y - atY);
  return { solved, scale, turn, dx, dy, toScreen: (u: number, v: number) => { const [x, y] = toStage(u, v); return [x + dx, y + dy] as [number, number]; } };
}

export function drawHands(c: CanvasRenderingContext2D, hands: HandArt, rest: TouchRest, t: number, view: { w: number; h: number; dpr: number; zoom: number }) {
  const cam = cameraAt(t, view.zoom);
  const { meet } = rest;
  const lens = (v: number, mid: number) => mid + (v - mid) * cam.zoom;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.clearRect(0, 0, c.canvas.width, c.canvas.height);

  const left = place(CHARCOAL_RIG, charcoalAngles(t), rest.charcoal, HAND_BOX, HAND_TIP, meet, t);
  const fill = (points: [number, number][]) => points.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](lens(x, meet.x), lens(y, meet.y)));
  const posed = (p: Point) => { const [x, y] = skin(left.solved, p.w, p.x, p.y); return left.toScreen(x, y); };

  c.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
  c.fillStyle = '#fff';
  for (const stroke of hands.strokes) {
    c.beginPath();
    for (const sub of stroke) { fill(sub.map(posed)); c.closePath(); }
    c.fill();
  }
  // Extensions appear only once the arm leaves its resting place.
  const grow = clamp((Math.abs(left.dx) + Math.abs(left.dy)) / 12);
  if (grow > 0) {
    for (const line of hands.extensions) {
      const side = (sign: number) => line.map((p) => {
        const h = p.half * grow * sign;
        const [x, y] = skin(left.solved, p.w, p.x + p.nx * h, p.y + p.ny * h);
        return left.toScreen(x, y);
      });
      c.beginPath();
      fill(side(1).concat(side(-1).reverse()));
      c.fill();
    }
  }

  const right = place(ASCII_RIG, asciiAngles(t), rest.ascii, ASCII_BOX, ASCII_TIP, meet, t);
  const added = clamp((Math.abs(right.dx) + Math.abs(right.dy)) / 12);
  c.fillStyle = '#ebebeb';
  for (const g of hands.glyphs) {
    if (g.added && added === 0) continue;
    const [u, v, angle] = skin(right.solved, g.w, g.cx, g.cy);
    const [x, y] = right.toScreen(u, v);
    const px = lens(x, meet.x);
    const py = lens(y, meet.y);
    if (px < -12 || px > view.w + 12 || py < -12 || py > view.h + 12) continue;
    const distance = Math.hypot(px - meet.x, py - meet.y);
    const front = (t - TOUCH_AT) * view.w * 0.32;
    const wave = t > TOUCH_AT ? Math.exp(-(((distance - front) / 60) ** 2)) * (1 - ease(8, 9, t)) : 0;
    const size = right.scale * cam.zoom;
    c.globalAlpha = clamp((g.alpha + wave * 0.55) * (g.added ? added : 1));
    const cos = Math.cos(angle + right.turn) * size * view.dpr;
    const sin = Math.sin(angle + right.turn) * size * view.dpr;
    c.setTransform(cos, sin, -sin, cos, px * view.dpr, py * view.dpr);
    c.translate(g.ox - g.cx, g.oy - g.cy);
    c.fill(g.path);
  }
  c.globalAlpha = 1;
}
