import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import type { Artwork } from '../../data/artworks';

interface ViewerProps {
  art: Artwork | null;
  onClose: () => void;
  onStep?: (delta: number) => void;
}

const MAX = 6;
interface View { k: number; x: number; y: number }
const WHOLE: View = { k: 1, x: 0, y: 0 };

// The drawing up close: whole first, then as near as the grain of the strokes.
// Wheel or pinch to move in, drag to wander.
export function Viewer({ art, onClose, onStep }: ViewerProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLButtonElement>(null);
  const fingers = useRef(new Map<number, [number, number]>());
  const travelled = useRef(0);
  const [view, setView] = useState<View>(WHOLE);
  const [glass, setGlass] = useState(false);
  const [spot, setSpot] = useState<{ x: number; y: number; style: CSSProperties } | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (art && !dialog.open) dialog.showModal();
    if (!art && dialog.open) dialog.close();
    setView(WHOLE);
    setGlass(false);
    setSpot(null);
  }, [art]);

  /** The hand lens: the same pixels, three times the size, under the pointer. */
  const lens = (event: PointerEvent) => {
    const img = stage.current?.querySelector('img');
    if (!img) return;
    const box = img.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (x < 0 || y < 0 || x > box.width || y > box.height) return setSpot(null);
    const half = 136;
    setSpot({
      x: event.clientX,
      // A finger would cover the glass, so it rides above on touch.
      y: event.clientY - (event.pointerType === 'touch' ? half : 0),
      style: {
        backgroundImage: `url("${img.src}")`,
        backgroundSize: `${box.width * 3}px ${box.height * 3}px`,
        backgroundPosition: `${half - x * 3}px ${half - y * 3}px`,
      },
    });
  };

  /** Which part of the sheet is on screen, for the little map. */
  const frame = () => {
    const el = stage.current;
    const img = el?.querySelector('img');
    if (!el || !img) return undefined;
    const w = img.offsetWidth * view.k;
    const h = img.offsetHeight * view.k;
    const vw = Math.min(1, el.clientWidth / w);
    const vh = Math.min(1, el.clientHeight / h);
    return { left: `${(0.5 - view.x / w - vw / 2) * 100}%`, top: `${(0.5 - view.y / h - vh / 2) * 100}%`, width: `${vw * 100}%`, height: `${vh * 100}%` };
  };

  /** Scales by `factor` while the point under the cursor stays put. */
  const zoom = (factor: number, clientX?: number, clientY?: number) => {
    const box = stage.current?.getBoundingClientRect();
    if (!box) return;
    const px = clientX === undefined ? 0 : clientX - box.left - box.width / 2;
    const py = clientY === undefined ? 0 : clientY - box.top - box.height / 2;
    setView((v) => {
      const k = Math.min(MAX, Math.max(1, v.k * factor));
      const r = k / v.k;
      return bound({ k, x: px - (px - v.x) * r, y: py - (py - v.y) * r });
    });
  };
  const bound = ({ k, x, y }: View): View => {
    const img = stage.current?.querySelector('img');
    const box = stage.current;
    if (!img || !box || k === 1) return WHOLE;
    const mx = Math.max(0, (img.offsetWidth * k - box.clientWidth) / 2);
    const my = Math.max(0, (img.offsetHeight * k - box.clientHeight) / 2);
    return { k, x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };

  // Wheel needs a listener that may cancel the page's own scroll.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.0022), event.clientX, event.clientY);
    };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  });

  const down = (event: PointerEvent<HTMLButtonElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!fingers.current.size) travelled.current = 0;
    fingers.current.set(event.pointerId, [event.clientX, event.clientY]);
    if (glass) lens(event);
  };
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    if (glass) return lens(event);
    const held = fingers.current;
    const was = held.get(event.pointerId);
    if (!was) return;
    const before = [...held.values()];
    held.set(event.pointerId, [event.clientX, event.clientY]);
    const dx = event.clientX - was[0];
    const dy = event.clientY - was[1];
    travelled.current += Math.abs(dx) + Math.abs(dy);
    if (held.size === 1) {
      setView((v) => bound({ k: v.k, x: v.x + dx, y: v.y + dy }));
    } else if (held.size === 2) {
      const after = [...held.values()];
      const span = (p: [number, number][]) => Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1;
      travelled.current += 100;
      zoom(span(after) / span(before), (after[0][0] + after[1][0]) / 2, (after[0][1] + after[1][1]) / 2);
    }
  };
  const lift = (event: PointerEvent<HTMLButtonElement>) => {
    fingers.current.delete(event.pointerId);
  };

  const near = view.k > 1.01;

  return (
    <dialog
      ref={ref}
      className={`viewer theme-dark${near ? ' viewer--near' : ''}`}
      aria-label={art?.title}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'l') {
          setGlass((v) => !v);
          setView(WHOLE);
          setSpot(null);
        } else if (event.key === '+' || event.key === '=') zoom(1.4);
        else if (event.key === '-') zoom(1 / 1.4);
        else if (near && event.key.startsWith('Arrow')) {
          event.preventDefault();
          const step = 90;
          setView((v) => bound({
            k: v.k,
            x: v.x + (event.key === 'ArrowLeft' ? step : event.key === 'ArrowRight' ? -step : 0),
            y: v.y + (event.key === 'ArrowUp' ? step : event.key === 'ArrowDown' ? -step : 0),
          }));
        } else if (event.key === 'ArrowRight') onStep?.(1);
        else if (event.key === 'ArrowLeft') onStep?.(-1);
      }}
    >
      {art && (
        <>
          <button
            ref={stage}
            type="button"
            className={`viewer__art${near ? ' viewer__art--near' : ''}${glass ? ' viewer__art--glass' : ''}`}
            aria-label={near ? 'see the whole drawing' : 'look closer'}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={lift}
            onPointerCancel={lift}
            onPointerLeave={() => setSpot(null)}
            onClick={(event) => {
              // The end of a drag is not a click.
              if (glass || (event.detail && travelled.current > 6)) return;
              if (near) setView(WHOLE);
              else zoom(3, event.detail ? event.clientX : undefined, event.detail ? event.clientY : undefined);
            }}
          >
            <img
              key={art.id}
              src={art.src}
              width={art.width}
              height={art.height}
              alt={art.alt}
              draggable={false}
              style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})` }}
            />
          </button>
          {glass && spot && <div className="viewer__glass" aria-hidden="true" style={{ ...spot.style, left: spot.x, top: spot.y }} />}
          {near && (
            <div className="viewer__map" aria-hidden="true">
              <img src={art.src} width={art.width} height={art.height} alt="" />
              <i style={frame()} />
            </div>
          )}
          <div className="viewer__about">
            <h3 className="viewer__title">{art.title}</h3>
            <p className="viewer__meta">{art.meta}</p>
            {art.note && <p className="viewer__note">{art.note}</p>}
          </div>
          <div className="viewer__bar">
            {onStep && <button type="button" aria-label="previous drawing" onClick={() => onStep(-1)}>prev</button>}
            <button type="button" aria-label="step back" disabled={!near} onClick={() => zoom(1 / 1.5)}>−</button>
            <output>{Math.round(view.k * 100)}%</output>
            <button type="button" aria-label="step closer" disabled={glass || view.k >= MAX} onClick={() => zoom(1.5)}>+</button>
            <button type="button" aria-pressed={glass} onClick={() => { setGlass((v) => !v); setView(WHOLE); setSpot(null); }}>lens</button>
            {onStep && <button type="button" aria-label="next drawing" onClick={() => onStep(1)}>next</button>}
          </div>
          <button type="button" className="viewer__close" onClick={onClose}>close</button>
        </>
      )}
    </dialog>
  );
}
