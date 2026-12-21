import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { prefersReducedMotion } from '../lib/motion';
import { paintSheetGrain } from '../lib/landmarkSketch';
import {
  drawAtlas,
  drawTool,
  onLandmarkArtReady,
  paintCover,
  paintNumerals,
  stampHoverPoint,
  stampRubPoint,
  stampRubStroke,
  type Progress,
} from '../lib/atlas';
import {
  EMAIL,
  LANDMARKS,
  REVEAL_AT,
  TWIN_HALF_SIZE,
  TWIN_OFFSET,
  isLandmarkComplete,
  landmarkById,
  reliefFor,
  rubCells,
  sketchSize,
  suggestLandmark,
  type Landmark,
  type LandmarkId,
} from '../lib/rubbing';
import { Tray, type Tool } from '../components/notfound/Tray';
import { Tear } from '../components/notfound/Tear';
import { WaxStamp } from '../components/notfound/WaxStamp';
import { ContactPanel } from '../components/notfound/ContactPanel';

const TAP_SLOP = 10;
const TEAR_DRAG = 120;
const HOT_DISTANCE = 160;
const HOT_HOLD_MS = 1500;
const WARM_GAP_MS = 4000;
const WEAR_MS = 6000;

interface Flags {
  charcoal: boolean;
  stylus: boolean;
}

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface Dust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface TearState {
  landmark: Landmark;
  origin: { x: number; y: number };
  direction: { x: number; y: number };
}

interface DragState {
  startX: number;
  startY: number;
  moved: number;
  originX: number;
  originY: number;
  pointerId: number;
}

function initialProgress(reduced: boolean): Progress {
  const result: Progress = {};
  for (const landmark of LANDMARKS) {
    result[landmark.id] = reduced ? { charcoal: 1, stylus: 1 } : { charcoal: 0, stylus: 0 };
  }
  return result;
}

function initialFlags(reduced: boolean): Record<string, Flags> {
  const result: Record<string, Flags> = {};
  for (const landmark of LANDMARKS) {
    result[landmark.id] = { charcoal: reduced, stylus: reduced };
  }
  return result;
}

function emptyRubbed(): Record<string, Record<Tool, Set<number>>> {
  const result: Record<string, Record<Tool, Set<number>>> = {};
  for (const landmark of LANDMARKS) {
    result[landmark.id] = { charcoal: new Set<number>(), stylus: new Set<number>() };
  }
  return result;
}

function eraserRadius(tool: Tool, width: number, touch: boolean): number {
  const base = Math.max(19, Math.min(30, width * 0.05));
  return (tool === 'stylus' ? base * 0.72 : base) * (touch ? 1.22 : 1);
}

export function NotFound() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const reduced = useMemo(() => prefersReducedMotion(), []);
  const suggestion = useMemo(() => suggestLandmark(pathname), [pathname]);

  const stageRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const coverRef = useRef<HTMLCanvasElement | null>(null);
  const atlasRef = useRef<HTMLCanvasElement | null>(null);
  const grainRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });

  const progressRef = useRef<Progress>(initialProgress(reduced));
  const rubbedRef = useRef(emptyRubbed());
  const uiRef = useRef<Record<string, Flags>>(initialFlags(reduced));
  const revealedAtlasRef = useRef(reduced);
  const needsAtlasRef = useRef(true);
  const forceFullRef = useRef(true);
  const dirtyRef = useRef<Rect | null>({ x0: 0, y0: 0, x1: 1, y1: 1 });

  const pointerRef = useRef({
    px: 0,
    py: 0,
    inside: false,
    down: false,
    type: 'mouse',
  });
  const prevRubRef = useRef<{ px: number; py: number } | null>(null);
  const hoverPrevRef = useRef<{ px: number; py: number } | null>(null);
  const cursorRef = useRef({ x: 0, y: 0, has: false, tilt: 0 });
  const lastToolRef = useRef<{ px: number; py: number } | null>(null);
  const particlesRef = useRef<Dust[]>([]);
  const demoRef = useRef<{ active: boolean; start: number; prev: { px: number; py: number } | null }>({
    active: !reduced,
    start: 0,
    prev: null,
  });
  const wearRef = useRef<{ x: number; y: number; start: number } | null>(null);
  const hotRef = useRef<{ id: string; since: number }>({ id: '', since: 0 });
  const lastWarmRef = useRef(-1e9);
  const warmTimerRef = useRef<number | null>(null);

  const dragRef = useRef<DragState | null>(null);
  const tearStartedRef = useRef(false);
  const suppressClickRef = useRef(false);
  const settleTimerRef = useRef<number | null>(null);

  const [ui, setUi] = useState<Record<string, Flags>>(() => initialFlags(reduced));
  const [tool, setTool] = useState<Tool>('charcoal');
  const toolRef = useRef<Tool>('charcoal');
  const [warm, setWarm] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [tear, setTear] = useState<TearState | null>(null);
  const tearRef = useRef<TearState | null>(null);
  tearRef.current = tear;

  const markDirty = useCallback((x0: number, y0: number, x1: number, y1: number) => {
    const current = dirtyRef.current;
    if (!current) {
      dirtyRef.current = { x0, y0, x1, y1 };
    } else {
      if (x0 < current.x0) current.x0 = x0;
      if (y0 < current.y0) current.y0 = y0;
      if (x1 > current.x1) current.x1 = x1;
      if (y1 > current.y1) current.y1 = y1;
    }
  }, []);

  const spawnDust = useCallback((px: number, py: number, vx: number, vy: number, count: number) => {
    const list = particlesRef.current;
    const clampedVx = Math.max(-6, Math.min(6, vx));
    const clampedVy = Math.max(-6, Math.min(6, vy));
    for (let i = 0; i < count; i++) {
      if (list.length >= 150) list.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.25 + Math.random() * 1.3;
      list.push({
        x: px + (Math.random() - 0.5) * 10,
        y: py + (Math.random() - 0.5) * 10,
        vx: clampedVx * 0.45 + Math.cos(angle) * speed,
        vy: clampedVy * 0.45 + Math.sin(angle) * speed - 0.25,
        size: 1 + Math.random() * 1.8,
        alpha: 0.28 + Math.random() * 0.4,
        life: 0,
        maxLife: 18 + Math.random() * 22,
      });
    }
  }, []);

  const paintAtlasNow = useCallback(() => {
    const { w, h, dpr } = sizeRef.current;
    if (!w || !h) return;
    if (!atlasRef.current) atlasRef.current = document.createElement('canvas');
    const atlas = atlasRef.current;
    const pw = Math.ceil(w * dpr);
    const ph = Math.ceil(h * dpr);
    if (atlas.width !== pw || atlas.height !== ph) {
      atlas.width = pw;
      atlas.height = ph;
    }
    const ctx = atlas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawAtlas(ctx, w, h, LANDMARKS, progressRef.current);
    needsAtlasRef.current = false;
    forceFullRef.current = true;
  }, []);

  const paintCoverNow = useCallback(() => {
    const { w, h, dpr } = sizeRef.current;
    if (!w || !h) return;
    if (!coverRef.current) coverRef.current = document.createElement('canvas');
    const cover = coverRef.current;
    const pw = Math.ceil(w * dpr);
    const ph = Math.ceil(h * dpr);
    if (cover.width !== pw || cover.height !== ph) {
      cover.width = pw;
      cover.height = ph;
    }
    const ctx = cover.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintCover(ctx, w, h);
    paintNumerals(ctx, w, h);

    // Baked still: pre-rubbed left 4, a peek hole in the 0, suggested landmark half revealed.
    const numeralHeight = Math.min(w, h) * 0.235;
    const gap = numeralHeight * 1.27;
    const centerX = w * 0.5;
    const numeralY = h * 0.33;

    const fourX = centerX - gap;
    const fourWidth = numeralHeight * 0.62;
    const top = numeralY - numeralHeight / 2;
    const bottom = numeralY + numeralHeight / 2;
    const crossY = numeralY + numeralHeight * 0.02;
    const rubWidth = numeralHeight * 0.035;
    stampRubStroke(ctx, fourX + fourWidth * 0.16, top, fourX - fourWidth * 0.46, crossY, rubWidth);
    stampRubStroke(ctx, fourX - fourWidth * 0.46, crossY, fourX + fourWidth * 0.46, crossY, rubWidth);
    stampRubStroke(ctx, fourX + fourWidth * 0.16, top, fourX + fourWidth * 0.16, bottom, rubWidth);
    stampRubPoint(ctx, centerX + fourWidth * 0.48, numeralY, numeralHeight * 0.045);

    const size = sketchSize(w, h);
    const suggested = suggestion.landmark;
    const sx = suggested.x * w;
    const sy = suggested.y * h;
    for (let dy = -size; dy <= size; dy += size * 0.16) {
      const ragged = size * 0.08 + Math.sin(dy * (1.6 / size) + 0.7) * size * 0.12;
      for (let dx = -size * 1.1; dx <= ragged; dx += size * 0.16) {
        if (dx * dx + dy * dy <= size * size * 1.16) {
          stampRubPoint(ctx, sx + dx, sy + dy, size * 0.3);
        }
      }
    }

    // After a resize the cover is fresh, so carve back anything already found.
    for (const landmark of LANDMARKS) {
      const state = progressRef.current[landmark.id];
      if (!state || state.charcoal < REVEAL_AT) continue;
      const lx = landmark.x * w;
      const ly = landmark.y * h;
      for (let dy = -size * 1.4; dy <= size * 1.4; dy += size * 0.17) {
        for (let dx = -size * 1.2; dx <= size * 1.9; dx += size * 0.17) {
          if (dx * dx + dy * dy <= size * size * 2.1) stampRubPoint(ctx, lx + dx, ly + dy, size * 0.32);
        }
      }
    }

    forceFullRef.current = true;
  }, [suggestion]);

  const finishAtlas = useCallback(() => {
    revealedAtlasRef.current = true;
    for (const landmark of LANDMARKS) {
      progressRef.current[landmark.id] = { charcoal: 1, stylus: 1 };
    }
    const next = initialFlags(true);
    uiRef.current = next;
    setUi(next);
    setWarm(null);
    demoRef.current.active = false;
    demoRef.current.prev = null;
    needsAtlasRef.current = true;
    forceFullRef.current = true;
  }, []);

  const syncUi = useCallback(() => {
    let changed = false;
    const next: Record<string, Flags> = { ...uiRef.current };
    for (const landmark of LANDMARKS) {
      const state = progressRef.current[landmark.id];
      const flags: Flags = { charcoal: state.charcoal >= REVEAL_AT, stylus: state.stylus >= REVEAL_AT };
      const previous = uiRef.current[landmark.id];
      if (previous.charcoal !== flags.charcoal || previous.stylus !== flags.stylus) {
        next[landmark.id] = flags;
        changed = true;
      }
    }
    if (!changed) return;
    uiRef.current = next;
    setUi(next);

  }, []);

  const applyRub = useCallback(
    (px: number, py: number, user: boolean, touch: boolean) => {
      const { w, h } = sizeRef.current;
      const cover = coverRef.current;
      if (!w || !h || !cover) return;
      const ctx = cover.getContext('2d');
      if (!ctx) return;

      const radius = eraserRadius(toolRef.current, w, touch);
      const prev = prevRubRef.current;
      const activeTool = toolRef.current;
      if (activeTool === 'charcoal' && prev) {
        stampRubStroke(ctx, prev.px, prev.py, px, py, radius);
        markDirty(
          Math.min(prev.px, px) - radius - 2,
          Math.min(prev.py, py) - radius - 2,
          Math.max(prev.px, px) + radius + 2,
          Math.max(prev.py, py) + radius + 2
        );
      } else if (activeTool === 'charcoal') {
        stampRubPoint(ctx, px, py, radius);
        markDirty(px - radius - 2, py - radius - 2, px + radius + 2, py + radius + 2);
      }
      prevRubRef.current = { px, py };

      if (!user) return;

      const vx = prev ? (px - prev.px) * 0.22 : 0;
      const vy = prev ? (py - prev.py) * 0.22 : 0;
      spawnDust(px, py, vx, vy, prev ? 3 : 2);

      if (revealedAtlasRef.current) return;

      const size = sketchSize(w, h);
      const markRadius = radius * 0.9;

      const from = prev ?? { px, py };
      const distance = Math.hypot(px - from.px, py - from.py);
      const steps = Math.max(1, Math.ceil(distance / (markRadius * 0.5)));
      for (let step = 1; step <= steps; step++) {
        const x = from.px + (px - from.px) * step / steps;
        const y = from.py + (py - from.py) * step / steps;
        for (const landmark of LANDMARKS) {
          const state = progressRef.current[landmark.id];
          if (activeTool === 'stylus' && state.charcoal < REVEAL_AT) continue;
          if (state[activeTool] >= REVEAL_AT) continue;
          const cx = landmark.x * w + (activeTool === 'stylus' ? size * TWIN_OFFSET : 0);
          const cy = landmark.y * h;
          const reach = activeTool === 'stylus' ? size * TWIN_HALF_SIZE * 1.42 : size * 1.05;
          if (Math.hypot(x - cx, y - cy) > reach + markRadius) continue;
          const relief = reliefFor(landmark.id, w, h, activeTool);
          const rubbed = rubbedRef.current[landmark.id][activeTool];
          if (!rubCells(relief, x, y, markRadius, rubbed)) continue;
          const ratio = rubbed.size / relief.cells.size;
          state[activeTool] = ratio;
          if (activeTool === 'stylus') needsAtlasRef.current = true;
          if (ratio >= REVEAL_AT) {
            needsAtlasRef.current = true;
            if (activeTool === 'charcoal') {
              stampRubPoint(ctx, cx, cy, size * 1.3);
              stampRubPoint(ctx, cx + size * TWIN_OFFSET, cy, size * 0.8);
              markDirty(cx - size * 1.4, cy - size * 1.4, cx + size * 2.1, cy + size * 1.4);
            }
          }
        }
      }
      syncUi();

      // Wear-through secret: 6 s of steady rubbing on bare paper.
      const onLandmark = LANDMARKS.some(
        (landmark) => Math.hypot(px - landmark.x * w, py - landmark.y * h) < size * 2
      );
      if (onLandmark) {
        wearRef.current = null;
      } else {
        const now = performance.now();
        const wear = wearRef.current;
        if (!wear || Math.hypot(px - wear.x, py - wear.y) > 26) {
          wearRef.current = { x: px, y: py, start: now };
        } else if (now - wear.start >= WEAR_MS) {
          wearRef.current = null;
          navigate('/');
        }
      }
    },
    [markDirty, navigate, spawnDust, syncUi]
  );

  /* Main effect: size, still paint, frame loop, visibility, keyboard. */
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const resize = () => {
      const rect = stage.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      if (!w || !h) return;
      const phone = window.matchMedia('(max-width: 720px)').matches;
      const dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);
      sizeRef.current = { w, h, dpr };
      canvas.width = Math.ceil(w * dpr);
      canvas.height = Math.ceil(h * dpr);

      if (!grainRef.current) grainRef.current = document.createElement('canvas');
      const grain = grainRef.current;
      grain.width = canvas.width;
      grain.height = canvas.height;
      const grainCtx = grain.getContext('2d');
      if (grainCtx) {
        grainCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        grainCtx.clearRect(0, 0, w, h);
        paintSheetGrain(grainCtx, w, h);
      }

      if (!atlasRef.current) atlasRef.current = document.createElement('canvas');
      paintAtlasNow();
      if (!reduced && !revealedAtlasRef.current) paintCoverNow();
      forceFullRef.current = true;
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);

    const unsubscribeArt = onLandmarkArtReady(() => {
      needsAtlasRef.current = true;
    });

    let rafId = 0;
    let hiddenAt = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      if (document.hidden) return;
      const { w, h, dpr } = sizeRef.current;
      if (!w || !h) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const cover = revealedAtlasRef.current ? null : coverRef.current;
      const coverCtx = cover ? cover.getContext('2d') : null;

      /* 1. Opening demo rub: the stick slides up, rubs, hands over. */
      const demo = demoRef.current;
      let demoPoint: { px: number; py: number } | null = null;
      if (demo.active && !reduced && !revealedAtlasRef.current) {
        if (!demo.start) demo.start = now;
        const elapsed = now - demo.start;
        if (elapsed <= 400) {
          demoPoint = { px: w * 0.5, py: h - 6 };
        } else {
          const u = Math.min(1, (elapsed - 400) / 1150);
          const target = suggestion.landmark;
          const size = sketchSize(w, h);
          const tx = target.x * w;
          const ty = target.y * h;
          let px: number;
          let py: number;
          if (u < 0.5) {
            const k = 1 - Math.pow(1 - u / 0.5, 3);
            px = w * 0.5 + (tx - w * 0.5) * k;
            py = h - 6 + (ty - (h - 6)) * k;
            demo.prev = { px, py };
          } else {
            const k = (u - 0.5) / 0.5;
            const angle = k * Math.PI * 2 * 1.3 + 0.9;
            px = tx + Math.cos(angle) * size * 0.55;
            py = ty + Math.sin(angle) * size * 0.42;
            if (coverCtx && demo.prev) {
              const radius = Math.max(15, Math.min(25, w * 0.028));
              stampRubStroke(coverCtx, demo.prev.px, demo.prev.py, px, py, radius);
              markDirty(
                Math.min(demo.prev.px, px) - radius - 2,
                Math.min(demo.prev.py, py) - radius - 2,
                Math.max(demo.prev.px, px) + radius + 2,
                Math.max(demo.prev.py, py) + radius + 2
              );
              spawnDust(px, py, Math.cos(angle + 1.5) * 1.5, Math.sin(angle + 1.5) * 1.2 - 0.4, 2);
            }
            demo.prev = { px, py };
          }
          demoPoint = { px, py };
          if (u >= 1) {
            demo.active = false;
            demo.prev = null;
            demoPoint = null;
          }
        }
      }

      /* 2. Hot and cold: 1.5 s within 160 px of an unfound landmark. */
      const pointer = pointerRef.current;
      if (pointer.inside && !pointer.down && !reduced && !revealedAtlasRef.current) {
        let nearest: Landmark | null = null;
        let nearestDistance = HOT_DISTANCE;
        for (const landmark of LANDMARKS) {
          if (isLandmarkComplete(progressRef.current[landmark.id])) continue;
          const distance = Math.hypot(pointer.px - landmark.x * w, pointer.py - landmark.y * h);
          if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = landmark;
          }
        }
        if (nearest) {
          const hot = hotRef.current;
          if (hot.id !== nearest.id) hotRef.current = { id: nearest.id, since: now };
          else if (now - hot.since >= HOT_HOLD_MS && now - lastWarmRef.current >= WARM_GAP_MS) {
            lastWarmRef.current = now;
            hotRef.current = { id: nearest.id, since: now };
            setWarm(nearest.id);
            if (warmTimerRef.current) window.clearTimeout(warmTimerRef.current);
            warmTimerRef.current = window.setTimeout(() => setWarm(null), 2400);
          }
        } else {
          hotRef.current.id = '';
        }
      } else {
        hotRef.current.id = '';
      }

      /* 3. Atlas repaint only when a landmark crosses a reveal threshold. */
      if (needsAtlasRef.current) paintAtlasNow();

      /* 4. Pointer tool (or the demo stick) on the sheet. */
      let toolPoint: { px: number; py: number } | null = null;
      let pressing = false;
      let tilt = 0;
      if (demoPoint) {
        toolPoint = demoPoint;
        pressing = demo.active && demoPoint.py < h - 30;
      } else {
        const cur = cursorRef.current;
        if (pointer.inside && !reduced && !revealedAtlasRef.current) {
          if (!cur.has) {
            cur.x = pointer.px;
            cur.y = pointer.py;
            cur.has = true;
          }
          const nx = cur.x + (pointer.px - cur.x) * 0.42;
          const ny = cur.y + (pointer.py - cur.y) * 0.42;
          cur.tilt += (Math.max(-0.3, Math.min(0.3, (nx - cur.x) * 0.06)) - cur.tilt) * 0.2;
          cur.x = nx;
          cur.y = ny;
          toolPoint = { px: nx, py: ny };
          pressing = pointer.down;
          tilt = cur.tilt;
        } else {
          cur.has = false;
        }
      }

      const previousTool = lastToolRef.current;
      if (previousTool) markDirty(previousTool.px - 70, previousTool.py - 70, previousTool.px + 70, previousTool.py + 70);
      if (toolPoint) markDirty(toolPoint.px - 70, toolPoint.py - 70, toolPoint.px + 70, toolPoint.py + 70);
      lastToolRef.current = toolPoint;

      /* 5. Dust kicked up by rubbing. */
      const dust = particlesRef.current;
      for (let i = dust.length - 1; i >= 0; i--) {
        const particle = dust[i];
        particle.life += 1;
        if (particle.life >= particle.maxLife) {
          dust.splice(i, 1);
          continue;
        }
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vx *= 0.92;
        particle.vy = particle.vy * 0.92 + 0.012;
        markDirty(particle.x - 4, particle.y - 4, particle.x + particle.size + 4, particle.y + particle.size + 4);
      }

      /* 6. Composite only the touched rectangle. */
      let region = dirtyRef.current;
      if (forceFullRef.current) {
        region = { x0: 0, y0: 0, x1: w, y1: h };
        forceFullRef.current = false;
      }
      dirtyRef.current = null;
      if (!region) return;

      const x0 = Math.max(0, Math.floor(region.x0));
      const y0 = Math.max(0, Math.floor(region.y0));
      const x1 = Math.min(w, Math.ceil(region.x1));
      const y1 = Math.min(h, Math.ceil(region.y1));
      if (x1 <= x0 || y1 <= y0) return;

      const sw = x1 - x0;
      const sh = y1 - y0;
      const sx = x0 * dpr;
      const sy = y0 * dpr;
      const sWidth = sw * dpr;
      const sHeight = sh * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, y0, sw, sh);
      ctx.clip();
      ctx.clearRect(x0, y0, sw, sh);
      if (atlasRef.current) ctx.drawImage(atlasRef.current, sx, sy, sWidth, sHeight, x0, y0, sw, sh);
      if (!revealedAtlasRef.current && coverRef.current) {
        ctx.drawImage(coverRef.current, sx, sy, sWidth, sHeight, x0, y0, sw, sh);
      }
      if (grainRef.current) ctx.drawImage(grainRef.current, sx, sy, sWidth, sHeight, x0, y0, sw, sh);
      for (const particle of dust) {
        const fade = 1 - particle.life / particle.maxLife;
        ctx.fillStyle = `rgba(241, 238, 231, ${(particle.alpha * fade).toFixed(3)})`;
        ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
      }
      if (toolPoint) {
        const scale = pointer.type === 'touch' && !demoPoint ? 1.12 : 1;
        drawTool(ctx, toolPoint.px, toolPoint.py, scale, tilt, pressing, toolRef.current);
      }
      ctx.restore();
    };

    rafId = window.requestAnimationFrame(frame);

    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (!rafId) {
        if (hiddenAt) {
          const gap = performance.now() - hiddenAt;
          if (demoRef.current.active && demoRef.current.start) demoRef.current.start += gap;
          hiddenAt = 0;
        }
        hotRef.current.id = '';
        rafId = window.requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || reduced || revealedAtlasRef.current) return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      finishAtlas();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      unsubscribeArt();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKey);
      if (warmTimerRef.current) window.clearTimeout(warmTimerRef.current);
      if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    };
  }, [finishAtlas, markDirty, paintAtlasNow, paintCoverNow, reduced, spawnDust, suggestion]);

  /* noindex while the 404 route is mounted */
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);

  const selectTool = useCallback((next: Tool) => {
    if (next === 'stylus') {
      const stylusReady = LANDMARKS.some((landmark) => uiRef.current[landmark.id].charcoal);
      if (!stylusReady) return;
    }
    toolRef.current = next;
    prevRubRef.current = null;
    setTool(next);
  }, []);

  const pointFromEvent = useCallback((clientX: number, clientY: number) => {
    const inner = innerRef.current;
    if (!inner) return null;
    const rect = inner.getBoundingClientRect();
    return {
      px: Math.max(0, Math.min(rect.width, clientX - rect.left)),
      py: Math.max(0, Math.min(rect.height, clientY - rect.top)),
    };
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (reduced) return;
      if ((event.target as HTMLElement).closest('a, button')) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      demoRef.current.active = false;
      demoRef.current.prev = null;
      const point = pointFromEvent(event.clientX, event.clientY);
      if (!point) return;
      if (event.isTrusted) {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* synthetic pointer without an active pointer id */
        }
      }
      const pointer = pointerRef.current;
      pointer.inside = true;
      pointer.down = true;
      pointer.px = point.px;
      pointer.py = point.py;
      pointer.type = event.pointerType;
      cursorRef.current.x = point.px;
      cursorRef.current.y = point.py;
      cursorRef.current.has = true;
      prevRubRef.current = null;
      wearRef.current = null;
      setWarm(null);
      applyRub(point.px, point.py, true, event.pointerType !== 'mouse');
    },
    [applyRub, pointFromEvent, reduced]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (reduced) return;
      const point = pointFromEvent(event.clientX, event.clientY);
      if (!point) return;
      const pointer = pointerRef.current;
      pointer.inside = true;
      pointer.px = point.px;
      pointer.py = point.py;
      pointer.type = event.pointerType;

      if (pointer.down) {
        applyRub(point.px, point.py, true, event.pointerType !== 'mouse');
        return;
      }

      if (event.pointerType === 'mouse' && !revealedAtlasRef.current) {
        // Hover mark: a faint trace with no button held.
        const cover = coverRef.current;
        const coverCtx = cover?.getContext('2d');
        const previous = hoverPrevRef.current;
        if (coverCtx && previous && Math.hypot(point.px - previous.px, point.py - previous.py) >= 2) {
          const steps = Math.max(1, Math.ceil(Math.hypot(point.px - previous.px, point.py - previous.py) / 4));
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            stampHoverPoint(
              coverCtx,
              previous.px + (point.px - previous.px) * t,
              previous.py + (point.py - previous.py) * t,
              8
            );
          }
          markDirty(
            Math.min(previous.px, point.px) - 11,
            Math.min(previous.py, point.py) - 11,
            Math.max(previous.px, point.px) + 11,
            Math.max(previous.py, point.py) + 11
          );
        }
        hoverPrevRef.current = point;
      }
    },
    [applyRub, markDirty, pointFromEvent, reduced]
  );

  const endRub = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const pointer = pointerRef.current;
    pointer.down = false;
    prevRubRef.current = null;
    wearRef.current = null;
    hoverPrevRef.current = null;
    if (event.pointerType !== 'mouse') pointer.inside = false;
  }, []);

  const handlePointerLeave = useCallback(() => {
    const pointer = pointerRef.current;
    pointer.down = false;
    pointer.inside = false;
    prevRubRef.current = null;
    hoverPrevRef.current = null;
    wearRef.current = null;
  }, []);

  /* Exit: tap, drag to an edge, or keyboard Enter on a completed landmark. */

  const goToLandmark = useCallback((landmark: Landmark) => {
    if (landmark.kind === 'contact') {
      setPanelOpen(true);
    } else if (landmark.path === '/cv/') {
      // The CV is a separate static site served outside the React router.
      window.location.assign(landmark.path);
    } else {
      navigate(landmark.path);
    }
  }, [navigate]);

  const startTear = useCallback(
    (landmark: Landmark, origin: { x: number; y: number }, direction?: { x: number; y: number }) => {
      if (tearStartedRef.current) return;
      tearStartedRef.current = true;
      setWarm(null);

      if (reduced) {
        tearStartedRef.current = false;
        goToLandmark(landmark);
        return;
      }

      let dir = direction;
      if (!dir) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const left = origin.x;
        const right = vw - origin.x;
        const top = origin.y;
        const bottom = vh - origin.y;
        const nearest = Math.min(left, right, top, bottom);
        dir =
          nearest === left
            ? { x: -1, y: 0 }
            : nearest === right
              ? { x: 1, y: 0 }
              : nearest === top
                ? { x: 0, y: -1 }
                : { x: 0, y: 1 };
      }
      setTear({ landmark, origin, direction: dir });
    },
    [goToLandmark, reduced]
  );

  const handleTearDone = useCallback(() => {
    const active = tearRef.current;
    if (!active) return;
    tearStartedRef.current = false;
    setTear(null);
    goToLandmark(active.landmark);
  }, [goToLandmark]);

  const settlePaper = useCallback(() => {
    const inner = innerRef.current;
    if (!inner) return;
    inner.style.transition = 'transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)';
    inner.style.transform = '';
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(() => {
      if (innerRef.current) innerRef.current.style.transition = '';
    }, 330);
  }, []);

  const onLinkPointerDown = useCallback(
    (event: React.PointerEvent<HTMLAnchorElement>, landmark: Landmark) => {
      event.stopPropagation();
      if (tearStartedRef.current) return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (!isLandmarkComplete(progressRef.current[landmark.id])) return;
      const rect = event.currentTarget.getBoundingClientRect();
      dragRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        moved: 0,
        originX: rect.left + rect.width / 2,
        originY: rect.top + rect.height / 2,
        pointerId: event.pointerId,
      };
      if (event.isTrusted) {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          /* ignore */
        }
      }
      setWarm(null);
    },
    []
  );

  const onLinkPointerMove = useCallback((event: React.PointerEvent<HTMLAnchorElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
    if (drag.moved > 8) {
      const inner = innerRef.current;
      if (inner) {
        inner.style.transition = '';
        const limit = 0.2;
        inner.style.transform = `translate(${(dx * limit).toFixed(1)}px, ${(dy * limit).toFixed(1)}px)`;
      }
    }
  }, []);

  const onLinkPointerUp = useCallback(
    (event: React.PointerEvent<HTMLAnchorElement>, landmark: Landmark) => {
      event.stopPropagation();
      const drag = dragRef.current;
      dragRef.current = null;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (drag.moved > 8) settlePaper();
      if (tearStartedRef.current) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const distance = Math.hypot(dx, dy);

      if (distance < TAP_SLOP) {
        suppressClickRef.current = true;
        startTear(landmark, { x: drag.originX, y: drag.originY });
        return;
      }

      if (distance >= TEAR_DRAG) {
        const towardEdge =
          (dx < -30 && -dx >= Math.abs(dy)) ||
          (dx > 30 && dx >= Math.abs(dy)) ||
          (dy < -30 && -dy >= Math.abs(dx)) ||
          (dy > 30 && dy >= Math.abs(dx));
        if (towardEdge) {
          suppressClickRef.current = true;
          startTear(
            landmark,
            { x: drag.originX, y: drag.originY },
            { x: dx / distance, y: dy / distance }
          );
          return;
        }
      }

      // Released early or away from an edge: the paper settles back.
      suppressClickRef.current = true;
    },
    [settlePaper, startTear]
  );

  const onLinkClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, landmark: Landmark) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (suppressClickRef.current && event.detail !== 0) {
        suppressClickRef.current = false;
        return;
      }
      suppressClickRef.current = false;
      if (tearStartedRef.current) return;
      if (!isLandmarkComplete(progressRef.current[landmark.id])) return;
      const rect = event.currentTarget.getBoundingClientRect();
      startTear(landmark, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    },
    [startTear]
  );

  const stylusVisible = !reduced && LANDMARKS.some((landmark) => ui[landmark.id].charcoal);
  const allFound = LANDMARKS.every((landmark) => ui[landmark.id].charcoal && ui[landmark.id].stylus);
  const finale = reduced || allFound;

  const warmLandmark = warm ? landmarkById(warm as LandmarkId) : null;
  const warmStyle = warmLandmark
    ? {
        left: warmLandmark.x > 0.5 ? 'auto' : '3.5%',
        right: warmLandmark.x > 0.5 ? '3.5%' : 'auto',
        top: `${Math.min(88, Math.max(10, warmLandmark.y * 100))}%`,
      }
    : undefined;

  const closePanel = useCallback(() => setPanelOpen(false), []);

  return (
    <main className="not-found" data-reduced={reduced ? 'true' : undefined}>
      <section
        ref={stageRef}
        className="not-found__stage"
        aria-label="charcoal sheet over a hand-drawn atlas"
        aria-describedby={!finale ? 'not-found-instruction' : undefined}
      >
        <div
          ref={innerRef}
          className="not-found__sheet"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endRub}
          onPointerCancel={endRub}
          onPointerLeave={handlePointerLeave}
        >
          <canvas ref={canvasRef} className="not-found__canvas" aria-hidden="true" />

          <div className="not-found__intro">
            <h1 className="not-found__title">off the map.</h1>
            {finale ? (
              <div className="not-found__finale">
                <WaxStamp />
                <div className="not-found__finale-text">
                  <p className="not-found__hand">you rubbed everything. let's talk.</p>
                </div>
              </div>
            ) : (
              <>
                <p className="not-found__copy">a wrong turn is still a turn.</p>
                {suggestion.matched && (
                  <p className="not-found__hint">did you mean {suggestion.landmark.name}?</p>
                )}
                {!reduced && (
                  <p className="not-found__instruction" id="not-found-instruction">
                    {tool === 'stylus' ? 'rub the grid' : stylusVisible ? 'select the stylus to fill the grid' : 'rub the sheet'}
                  </p>
                )}
              </>
            )}
          </div>

          {warmLandmark && (
            <span key={warm} className="not-found__warm" style={warmStyle} aria-hidden="true">
              warm
            </span>
          )}

          {LANDMARKS.map((landmark) => {
            const flags = ui[landmark.id];
            const complete = flags.charcoal && flags.stylus;
            return (
              <a
                key={landmark.id}
                href={landmark.path}
                draggable={false}
                className={`not-found__landmark${complete ? ' is-complete' : ''}`}
                style={{ left: `${landmark.x * 100}%`, top: `${landmark.y * 100}%` }}
                tabIndex={complete ? 0 : -1}
                aria-hidden={complete ? undefined : true}
                aria-label={landmark.name}
                onPointerDown={(event) => onLinkPointerDown(event, landmark)}
                onPointerMove={onLinkPointerMove}
                onPointerUp={(event) => onLinkPointerUp(event, landmark)}
                onPointerCancel={() => {
                  dragRef.current = null;
                  settlePaper();
                }}
                onClick={(event) => onLinkClick(event, landmark)}
              >
                <span className="not-found__landmark-label">{landmark.name}</span>
              </a>
            );
          })}
        </div>
      </section>

      <div className={`not-found__bar${finale ? ' not-found__bar--finale' : ''}`}>
        <Link to="/" className="not-found__home">
          home
        </Link>
        {!reduced && <Tray tool={tool} stylusVisible={stylusVisible} onSelect={selectTool} />}
        {finale ? (
          <a className="not-found__mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
        ) : (
          <span className="not-found__bar-end" aria-hidden="true" />
        )}
      </div>

      {tear && (
        <Tear
          landmark={tear.landmark}
          origin={tear.origin}
          direction={tear.direction}
          onDone={handleTearDone}
        />
      )}
      {panelOpen && <ContactPanel onClose={closePanel} />}
    </main>
  );
}
