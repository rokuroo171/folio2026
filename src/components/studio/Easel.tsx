import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { Artwork } from '../../data/artworks';
import { prefersReducedMotion } from '../../lib/motion';
import { brush, recall, redraw, remember, TOOLS, type Mark, type ToolId } from '../../lib/sketch';

const PAPERS = [
  { id: 'cream', label: 'cream', color: '#efeae0' },
  { id: 'toned', label: 'toned grey', color: '#8f897e' },
  { id: 'black', label: 'black', color: '#1b1a18' },
] as const;
type Paper = (typeof PAPERS)[number];

function readPaper() {
  try {
    return localStorage.getItem('studio-paper');
  } catch {
    return null;
  }
}

// A blank sheet the visitor can draw on. Nothing leaves their browser.
export function Easel({ onPin }: { onPin: (art: Artwork) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const marks = useRef<Mark[]>(recall());
  const live = useRef<{ mark: Mark; paint: (i: number) => void } | null>(null);
  const replaying = useRef(0);
  const [tool, setTool] = useState<ToolId>('charcoal');
  const [size, setSize] = useState(1);
  const [count, setCount] = useState(marks.current.length);
  const [playing, setPlaying] = useState(false);
  const [paper, setPaper] = useState<Paper>(() => PAPERS.find((p) => p.id === readPaper()) ?? PAPERS[0]);
  const [wide, setWide] = useState(false);
  const undone = useRef<Mark[]>([]);
  const [redoable, setRedoable] = useState(0);
  const deskRef = useRef<HTMLDivElement>(null);
  const fine = useRef(window.matchMedia('(pointer: fine)').matches).current;
  // On touch screens drawing is opt in, so the sheet does not trap scrolling.
  const [armed, setArmed] = useState(fine);

  const stopReplay = () => {
    if (!replaying.current) return;
    cancelAnimationFrame(replaying.current);
    replaying.current = 0;
    setPlaying(false);
    if (ref.current) redraw(ref.current, marks.current);
  };

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const fit = () => {
      const k = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.round(canvas.offsetWidth * k);
      const height = Math.round(canvas.offsetHeight * k);
      if (!width || (canvas.width === width && canvas.height === height)) return;
      canvas.width = width;
      canvas.height = height;
      redraw(canvas, marks.current);
    };
    const ro = new ResizeObserver(fit);
    ro.observe(canvas);
    fit();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(replaying.current);
    };
  }, []);

  const at = (event: PointerEvent<HTMLCanvasElement>, pressure: number) => {
    const box = event.currentTarget.getBoundingClientRect();
    const round = (v: number) => Math.round(v * 10000) / 10000;
    return [round((event.clientX - box.left) / box.width), round((event.clientY - box.top) / box.width), round(pressure)];
  };
  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    const c = ref.current?.getContext('2d');
    if (!c || !armed || event.button !== 0 || !event.isPrimary) return;
    stopReplay();
    event.currentTarget.setPointerCapture(event.pointerId);
    const mark: Mark = { tool, size, seed: 1 + Math.floor(Math.random() * 1e6), points: at(event, 1) };
    live.current = { mark, paint: brush(c, mark) };
    live.current.paint(0);
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    const held = live.current;
    if (!held || !event.isPrimary) return;
    const p = held.mark.points;
    const next = at(event, 1);
    const speed = Math.hypot(next[0] - p[p.length - 3], next[1] - p[p.length - 2]) * event.currentTarget.offsetWidth;
    if (speed < 1.5) return;
    next[2] = event.pointerType === 'pen' ? 0.4 + event.pressure : Math.max(0.55, 1.15 - speed / 70);
    p.push(...next);
    held.paint(p.length / 3 - 1);
  };
  const up = () => {
    const held = live.current;
    live.current = null;
    if (!held) return;
    marks.current.push(held.mark);
    undone.current = [];
    setRedoable(0);
    remember(marks.current);
    setCount(marks.current.length);
  };

  const change = (next: Mark[]) => {
    stopReplay();
    marks.current = next;
    remember(next);
    setCount(next.length);
    if (ref.current) redraw(ref.current, next);
  };

  const undo = () => {
    const last = marks.current[marks.current.length - 1];
    if (!last) return;
    undone.current.push(last);
    setRedoable(undone.current.length);
    change(marks.current.slice(0, -1));
  };
  const redo = () => {
    const next = undone.current.pop();
    if (!next) return;
    setRedoable(undone.current.length);
    change([...marks.current, next]);
  };
  const choosePaper = (next: Paper) => {
    setPaper(next);
    try {
      localStorage.setItem('studio-paper', next.id);
    } catch {
      // The choice simply lasts for this visit.
    }
  };
  // The desk can take the whole window, which also makes drawing safe on touch.
  const spread = (next: boolean) => {
    setWide(next);
    if (next) setArmed(true);
    else setArmed(fine);
  };
  useEffect(() => {
    if (!wide) return;
    const desk = deskRef.current;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    desk?.focus({ preventScroll: true });
    // A button that disables itself drops focus, so Escape is heard on the window.
    const leave = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setWide(false);
      setArmed(fine);
    };
    window.addEventListener('keydown', leave);
    return () => {
      window.removeEventListener('keydown', leave);
      root.style.overflow = overflow;
    };
  }, [wide, fine]);
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const key = event.key.toLowerCase();
    if ((event.ctrlKey || event.metaKey) && (key === 'z' || key === 'y')) {
      event.preventDefault();
      if (key === 'y' || event.shiftKey) redo();
      else undo();
    } else if (event.ctrlKey || event.metaKey || event.altKey) return;
    else if (key >= '1' && key <= String(TOOLS.length)) setTool(TOOLS[Number(key) - 1].id);
    else if (key === '[') setSize((v) => Math.max(0.4, v - 0.2));
    else if (key === ']') setSize((v) => Math.min(3, v + 0.2));
    else if (key === 'f') spread(!wide);
  };

  // Draws the sheet again from the first stroke, about six seconds at most.
  const replay = () => {
    const canvas = ref.current;
    const c = canvas?.getContext('2d');
    if (!canvas || !c || prefersReducedMotion()) return;
    stopReplay();
    c.clearRect(0, 0, canvas.width, canvas.height);
    const total = marks.current.reduce((sum, m) => sum + m.points.length / 3, 0);
    const pace = Math.max(1, Math.ceil(total / 360));
    let index = 0;
    let point = 0;
    let paint = brush(c, marks.current[0]);
    setPlaying(true);
    const tick = () => {
      for (let n = 0; n < pace && index < marks.current.length; n++) {
        paint(point++);
        if (point * 3 >= marks.current[index].points.length) {
          point = 0;
          if (++index < marks.current.length) paint = brush(c, marks.current[index]);
        }
      }
      if (index < marks.current.length) replaying.current = requestAnimationFrame(tick);
      else {
        replaying.current = 0;
        setPlaying(false);
      }
    };
    replaying.current = requestAnimationFrame(tick);
  };

  /** The drawing laid onto paper, as a picture. */
  const flatten = () => {
    const canvas = ref.current;
    if (!canvas) return null;
    stopReplay();
    const k = Math.min(1, 1600 / canvas.width);
    const out = document.createElement('canvas');
    out.width = Math.round(canvas.width * k);
    out.height = Math.round(canvas.height * k);
    const c = out.getContext('2d');
    if (!c) return null;
    c.fillStyle = paper.color;
    c.fillRect(0, 0, out.width, out.height);
    c.drawImage(canvas, 0, 0, out.width, out.height);
    return { src: out.toDataURL('image/png'), width: out.width, height: out.height };
  };
  const save = () => {
    const picture = flatten();
    if (!picture) return;
    const link = document.createElement('a');
    link.download = 'my charcoal sketch.png';
    link.href = picture.src;
    link.click();
  };
  const pin = () => {
    const picture = flatten();
    if (!picture) return;
    onPin({ id: 'yours', title: 'yours', meta: 'drawn here, on this sheet', alt: 'your own drawing', note: 'this one is by you. keep it.', ...picture });
  };

  const empty = count === 0;

  return (
    <section className="easel" aria-labelledby="easel-title">
      <div className="studio__heading">
        <h3 id="easel-title">your turn</h3>
        <p>a clean sheet and the same stick of charcoal. it stays in your browser.</p>
      </div>
      <div
        ref={deskRef}
        className={`desk${wide ? ' desk--wide' : ''}`}
        tabIndex={-1}
        onKeyDown={keys}
        {...(wide ? { role: 'dialog', 'aria-modal': true, 'aria-label': 'drawing desk', 'data-lenis-prevent': true } : {})}
      >
        <div className="desk__tray" role="group" aria-label="tools">
          {TOOLS.map((t, i) => (
            <button key={t.id} type="button" className="stick" aria-pressed={tool === t.id} title={`${t.label} (${i + 1})`} onClick={() => setTool(t.id)}>
              <i data-tool={t.id} aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          ))}
          <label className="desk__size">
            <span>size</span>
            <input type="range" min="0.4" max="3" step="0.1" value={size} onChange={(event) => setSize(Number(event.target.value))} />
            <b aria-hidden="true" style={{ transform: `scale(${size / 3})` }} />
          </label>
          <div className="desk__papers" role="group" aria-label="paper">
            {PAPERS.map((p) => (
              <button key={p.id} type="button" aria-pressed={paper.id === p.id} aria-label={`${p.label} paper`} title={`${p.label} paper`} style={{ background: p.color }} onClick={() => choosePaper(p)} />
            ))}
          </div>
        </div>
        <div className="easel__sheet" style={{ backgroundColor: paper.color }}>
          <canvas
            ref={ref}
            className={`easel__canvas${armed ? ' easel__canvas--armed' : ''}`}
            role="img"
            aria-label="drawing sheet"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          />
          {empty && (
            <p className={`easel__prompt${paper.id === 'cream' ? '' : ' easel__prompt--light'}`} aria-hidden="true">
              {armed ? 'draw here' : 'pick up the charcoal below'}
            </p>
          )}
        </div>
        <div className="easel__tools">
          {!fine && !wide && (
            <button type="button" aria-pressed={armed} onClick={() => setArmed((v) => !v)}>
              {armed ? 'put it down' : 'pick up the charcoal'}
            </button>
          )}
          <button type="button" onClick={undo} disabled={empty}>undo</button>
          <button type="button" onClick={redo} disabled={!redoable}>redo</button>
          <button type="button" onClick={() => { undone.current = []; setRedoable(0); change([]); }} disabled={empty}>fresh sheet</button>
          <button type="button" onClick={replay} disabled={empty || playing}>watch it again</button>
          <button type="button" onClick={() => spread(!wide)}>{wide ? 'leave the desk' : 'full desk'}</button>
          <span className="easel__space" />
          <button type="button" onClick={save} disabled={empty}>keep it</button>
          <button type="button" className="easel__pin" onClick={() => { spread(false); pin(); }} disabled={empty}>lay it on the table</button>
        </div>
      </div>
    </section>
  );
}
