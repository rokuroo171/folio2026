import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { Artwork } from '../../data/artworks';
import { prefersReducedMotion } from '../../lib/motion';
import { createSheetRenderer, type SheetState } from './sheetGl';

interface SheetProps {
  art: Artwork;
  turned: boolean;
  direction: number;
  onTurn: (turned: boolean) => void;
  onOpen: () => void;
}

const rest = (): SheetState => ({ turn: 0, tiltX: 0, tiltY: 0, lampX: -120, lampY: 160, lift: 0, slide: 0, way: 1 });

export function Sheet({ art, turned, direction, onTurn, onOpen }: SheetProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<ReturnType<typeof createSheetRenderer>>(null);
  const now = useRef<SheetState>(rest());
  const goal = useRef<SheetState>(rest());
  const wake = useRef<() => void>(() => {});
  const drag = useRef<{ x: number; turn: number; moved: boolean } | null>(null);
  const [ready, setReady] = useState(false);

  // The renderer and its loop, which sleeps once the sheet has settled.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const sheet = createSheetRenderer(canvas);
    renderer.current = sheet;
    if (!sheet) return;
    const still = prefersReducedMotion();
    let frame = 0;
    let last = 0;
    const tick = (time: number) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0.016;
      last = time;
      let moving = false;
      for (const key of Object.keys(now.current) as (keyof SheetState)[]) {
        const gap = goal.current[key] - now.current[key];
        const rate = key === 'turn' ? 7 : key === 'slide' ? 8 : 10;
        now.current[key] += still ? gap : gap * (1 - Math.exp(-rate * dt));
        if (Math.abs(goal.current[key] - now.current[key]) > (key === 'slide' || key.startsWith('lamp') ? 0.4 : 0.001)) moving = true;
      }
      sheet.draw(now.current);
      frame = moving ? requestAnimationFrame(tick) : 0;
      if (!moving) last = 0;
    };
    wake.current = () => { frame ||= requestAnimationFrame(tick); };
    const ro = new ResizeObserver(() => { sheet.fit(); wake.current(); });
    ro.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      sheet.destroy();
      wake.current = () => {};
    };
  }, []);

  // Lay a new sheet on the table, sliding in from the side it was asked from.
  useEffect(() => {
    let dead = false;
    const image = new Image();
    image.src = art.src;
    Promise.all([image.decode(), document.fonts.ready]).then(() => {
      const sheet = renderer.current;
      const canvas = canvasRef.current;
      if (dead || !sheet || !canvas) return;
      sheet.set(art, image);
      if (direction && !prefersReducedMotion()) {
        now.current = { ...rest(), slide: direction * canvas.clientWidth, lift: 1 };
        goal.current = rest();
      }
      setReady(true);
      wake.current();
    }).catch(() => setReady(false));
    return () => { dead = true; };
  }, [art, direction]);

  useEffect(() => {
    goal.current.turn = turned ? 1 : 0;
    wake.current();
  }, [turned]);

  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = box.height / 2 - (event.clientY - box.top);
    goal.current.lampX = x;
    goal.current.lampY = y;
    if (!prefersReducedMotion() && event.pointerType === 'mouse') {
      goal.current.tiltX = Math.max(-1, Math.min(1, x / box.width * 2)) * 0.16;
      goal.current.tiltY = Math.max(-1, Math.min(1, y / box.height * 2)) * 0.12;
    }
    const held = drag.current;
    if (held) {
      const dx = event.clientX - held.x;
      if (Math.abs(dx) > 8) held.moved = true;
      const span = (renderer.current?.half.x ?? 200) * 1.7;
      // The paper goes wherever it is pushed: left or right, from either face.
      if (held.moved) {
        const back = held.turn > 0.5;
        const way = (dx < 0 ? 1 : -1) * (back ? -1 : 1);
        now.current.way = goal.current.way = way;
        const pulled = Math.min(1, Math.abs(dx) / span);
        goal.current.turn = back ? 1 - pulled : pulled;
      }
    }
    wake.current();
  };
  const up = () => {
    const held = drag.current;
    drag.current = null;
    goal.current.lift = 0;
    if (!held) return;
    if (!held.moved) {
      onOpen();
      return;
    }
    const next = goal.current.turn > (held.turn > 0.5 ? 0.7 : 0.3);
    goal.current.turn = next ? 1 : 0;
    onTurn(next);
    wake.current();
  };
  const cancel = () => {
    drag.current = null;
    goal.current.turn = turned ? 1 : 0;
    goal.current.lift = 0;
    wake.current();
  };

  return (
    <div className={`sheet${ready ? ' sheet--ready' : ''}`}>
      <img className="sheet__still" src={art.src} width={art.width} height={art.height} alt={art.alt} />
      <canvas
        ref={canvasRef}
        className="sheet__gl"
        aria-hidden="true"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, turn: turned ? 1 : 0, moved: false };
          goal.current.lift = 0.35;
          wake.current();
        }}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        onPointerLeave={() => {
          goal.current.tiltX = goal.current.tiltY = 0;
          wake.current();
        }}
      />
    </div>
  );
}
